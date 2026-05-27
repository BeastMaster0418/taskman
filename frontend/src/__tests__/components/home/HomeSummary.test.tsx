import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import HomeSummary from "@/components/home/HomeSummary";
import * as homeApi from "@/lib/api/home";
import { ApiError } from "@/lib/api/errors";

const mockUser = { id: "usr_1", email: "test@example.com", displayName: "山田 太郎" };

vi.mock("@/lib/api/home");

const mockSummary = { taskTotal: 10, taskOpen: 6, taskOverdue: 2 };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("HomeSummary", () => {
  it("shows welcome message with user display name", async () => {
    vi.mocked(homeApi.getHomeSummary).mockResolvedValue(mockSummary);
    render(<HomeSummary user={mockUser} />);
    expect(screen.getByText(/山田 太郎/)).toBeTruthy();
  });

  it("shows skeleton while loading", () => {
    vi.mocked(homeApi.getHomeSummary).mockReturnValue(new Promise(() => {}));
    render(<HomeSummary user={mockUser} />);
    const skeletons = document.querySelectorAll(".summary-skeleton");
    expect(skeletons.length).toBe(3);
  });

  it("displays summary values after successful fetch", async () => {
    vi.mocked(homeApi.getHomeSummary).mockResolvedValue(mockSummary);
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      expect(screen.getByLabelText("タスク総数: 10件")).toBeTruthy();
      expect(screen.getByLabelText("未完了タスク: 6件")).toBeTruthy();
      expect(screen.getByLabelText("期限切れタスク: 2件")).toBeTruthy();
    });
  });

  it("displays 0 values without breaking layout", async () => {
    vi.mocked(homeApi.getHomeSummary).mockResolvedValue({ taskTotal: 0, taskOpen: 0, taskOverdue: 0 });
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      expect(screen.getByLabelText("タスク総数: 0件")).toBeTruthy();
    });
  });

  it("shows error and retry button on fetch failure", async () => {
    vi.mocked(homeApi.getHomeSummary).mockRejectedValue(new Error("network error"));
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeTruthy();
      expect(screen.getByRole("button", { name: "再取得" })).toBeTruthy();
    });
  });

  it("retries fetch when retry button is clicked", async () => {
    vi.mocked(homeApi.getHomeSummary)
      .mockRejectedValueOnce(new Error("fail"))
      .mockResolvedValueOnce(mockSummary);
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "再取得" })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole("button", { name: "再取得" }));
    await waitFor(() => {
      expect(screen.getByLabelText("タスク総数: 10件")).toBeTruthy();
    });
  });

  it("highlights overdue card when taskOverdue > 0", async () => {
    vi.mocked(homeApi.getHomeSummary).mockResolvedValue(mockSummary);
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      const cards = document.querySelectorAll(".summary-card--highlight");
      expect(cards.length).toBe(1);
    });
  });

  it("does not highlight overdue card when taskOverdue is 0", async () => {
    vi.mocked(homeApi.getHomeSummary).mockResolvedValue({ taskTotal: 5, taskOpen: 3, taskOverdue: 0 });
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      const cards = document.querySelectorAll(".summary-card--highlight");
      expect(cards.length).toBe(0);
    });
  });

  it("shows link to task list", () => {
    vi.mocked(homeApi.getHomeSummary).mockReturnValue(new Promise(() => {}));
    render(<HomeSummary user={mockUser} />);
    const link = screen.getByRole("link", { name: "タスク一覧を見る" });
    expect(link.getAttribute("href")).toBe("/tasks");
  });

  it("shows link to create task", () => {
    vi.mocked(homeApi.getHomeSummary).mockReturnValue(new Promise(() => {}));
    render(<HomeSummary user={mockUser} />);
    const link = screen.getByRole("link", { name: "タスクを作成する" });
    expect(link.getAttribute("href")).toBe("/tasks/new");
  });

  it("redirects to /login on 401 error", async () => {
    const originalLocation = window.location;
    // @ts-expect-error jsdom workaround
    delete window.location;
    window.location = { ...originalLocation, href: "" } as Location;

    vi.mocked(homeApi.getHomeSummary).mockRejectedValue(
      new ApiError(401, "UNAUTHENTICATED", "ログインしてください")
    );
    render(<HomeSummary user={mockUser} />);
    await waitFor(() => {
      expect(window.location.href).toBe("/login");
    });

    window.location = originalLocation;
  });
});
