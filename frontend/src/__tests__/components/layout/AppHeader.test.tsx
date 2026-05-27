import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AppHeader from "../../../components/layout/AppHeader";
import { ApiError } from "../../../lib/api/errors";

const mockPush = vi.hoisted(() => vi.fn());
const mockPathname = vi.hoisted(() => vi.fn(() => "/"));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: mockPathname,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
    "aria-current": ariaCurrent,
    onClick,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    "aria-current"?: React.AriaAttributes["aria-current"];
    onClick?: () => void;
  }) => (
    <a
      href={href}
      className={className}
      aria-current={ariaCurrent}
      onClick={onClick}
    >
      {children}
    </a>
  ),
}));

const mockLogout = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/auth", () => ({
  logout: mockLogout,
}));

const defaultUser = {
  id: "usr_1",
  email: "test@example.com",
  displayName: "山田 太郎",
};

describe("AppHeader", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockLogout.mockReset();
    mockPathname.mockReturnValue("/");
  });

  describe("layout", () => {
    it("renders service name, nav links, username and logout button", () => {
      render(<AppHeader user={defaultUser} />);
      expect(screen.getByText("Task Management")).toBeTruthy();
      expect(screen.getAllByRole("link", { name: "ホーム" })[0]).toBeTruthy();
      expect(screen.getAllByRole("link", { name: "タスク" })[0]).toBeTruthy();
      expect(screen.getByText("山田 太郎")).toBeTruthy();
      expect(
        screen.getAllByRole("button", { name: "ログアウト" })[0]
      ).toBeTruthy();
    });

    it("service name links to /", () => {
      render(<AppHeader user={defaultUser} />);
      const brand = screen.getByText("Task Management").closest("a");
      expect(brand?.getAttribute("href")).toBe("/");
    });
  });

  describe("active navigation", () => {
    it("marks home link as active when on /", () => {
      mockPathname.mockReturnValue("/");
      render(<AppHeader user={defaultUser} />);
      const homeLinks = screen.getAllByRole("link", { name: "ホーム" });
      expect(homeLinks[0].getAttribute("aria-current")).toBe("page");
      const taskLinks = screen.getAllByRole("link", { name: "タスク" });
      expect(taskLinks[0].getAttribute("aria-current")).toBeNull();
    });

    it("marks tasks link as active when on /tasks", () => {
      mockPathname.mockReturnValue("/tasks");
      render(<AppHeader user={defaultUser} />);
      const taskLinks = screen.getAllByRole("link", { name: "タスク" });
      expect(taskLinks[0].getAttribute("aria-current")).toBe("page");
      const homeLinks = screen.getAllByRole("link", { name: "ホーム" });
      expect(homeLinks[0].getAttribute("aria-current")).toBeNull();
    });

    it("marks tasks link as active on task detail path", () => {
      mockPathname.mockReturnValue("/tasks/tsk_abc123");
      render(<AppHeader user={defaultUser} />);
      const taskLinks = screen.getAllByRole("link", { name: "タスク" });
      expect(taskLinks[0].getAttribute("aria-current")).toBe("page");
    });
  });

  describe("logout", () => {
    it("calls logout API and navigates to /login on success", async () => {
      mockLogout.mockResolvedValue(undefined);
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
      await waitFor(() => {
        expect(mockLogout).toHaveBeenCalled();
        expect(mockPush).toHaveBeenCalledWith("/login");
      });
    });

    it("navigates to /login on 401 UNAUTHENTICATED without showing error", async () => {
      mockLogout.mockRejectedValue(
        new ApiError(401, "UNAUTHENTICATED", "ログインしてください")
      );
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/login");
      });
      expect(screen.queryByRole("alert")).toBeNull();
    });

    it("shows CSRF error message on 403 CSRF_FAILED", async () => {
      mockLogout.mockRejectedValue(
        new ApiError(403, "CSRF_FAILED", "再読み込みして再度お試しください")
      );
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
      await waitFor(() => {
        expect(
          screen.getByText("再読み込みして再度お試しください")
        ).toBeTruthy();
      });
    });

    it("shows generic error message on server error", async () => {
      mockLogout.mockRejectedValue(
        new ApiError(500, "INTERNAL_SERVER_ERROR", "error")
      );
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
      await waitFor(() => {
        expect(
          screen.getByText("時間をおいて再度お試しください")
        ).toBeTruthy();
      });
    });

    it("disables logout button while logging out", async () => {
      let resolveLogout!: () => void;
      mockLogout.mockReturnValue(
        new Promise<void>((resolve) => {
          resolveLogout = resolve;
        })
      );
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
      await waitFor(() => {
        const btns = screen.getAllByRole("button", { name: "ログアウト中..." });
        expect((btns[0] as HTMLButtonElement).disabled).toBe(true);
      });
      resolveLogout();
    });

    it("does not call logout twice when clicked rapidly", async () => {
      let resolveLogout!: () => void;
      mockLogout.mockReturnValue(
        new Promise<void>((resolve) => {
          resolveLogout = resolve;
        })
      );
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
      await waitFor(() => {
        expect(
          screen.getAllByRole("button", { name: "ログアウト中..." })
        ).toBeTruthy();
      });
      await user.click(
        screen.getAllByRole("button", { name: "ログアウト中..." })[0]
      );
      expect(mockLogout).toHaveBeenCalledTimes(1);
      resolveLogout();
    });
  });

  describe("mobile menu", () => {
    it("shows mobile menu toggle button", () => {
      render(<AppHeader user={defaultUser} />);
      expect(screen.getByRole("button", { name: "メニューを開く" })).toBeTruthy();
    });

    it("toggles mobile menu on hamburger click", async () => {
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      const menuBtn = screen.getByRole("button", { name: "メニューを開く" });

      expect(menuBtn.getAttribute("aria-expanded")).toBe("false");
      expect(screen.queryByRole("navigation", { name: "モバイルメニュー" })).toBeNull();

      await user.click(menuBtn);
      expect(menuBtn.getAttribute("aria-expanded")).toBe("true");
      expect(
        screen.getByRole("navigation", { name: "モバイルメニュー" })
      ).toBeTruthy();

      await user.click(menuBtn);
      expect(menuBtn.getAttribute("aria-expanded")).toBe("false");
      expect(screen.queryByRole("navigation", { name: "モバイルメニュー" })).toBeNull();
    });

    it("closes mobile menu when a nav link is clicked", async () => {
      render(<AppHeader user={defaultUser} />);
      const user = userEvent.setup();
      await user.click(screen.getByRole("button", { name: "メニューを開く" }));
      expect(
        screen.getByRole("navigation", { name: "モバイルメニュー" })
      ).toBeTruthy();
      const mobileHomeLinks = screen
        .getByRole("navigation", { name: "モバイルメニュー" })
        .querySelectorAll("a");
      await user.click(mobileHomeLinks[0]);
      expect(screen.queryByRole("navigation", { name: "モバイルメニュー" })).toBeNull();
    });
  });
});
