import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginForm from "../../../components/login/LoginForm";
import { ApiError } from "../../../lib/api/errors";

const mockPush = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockLogin = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/auth", () => ({
  login: mockLogin,
}));

describe("LoginForm", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockLogin.mockReset();
  });

  it("renders email input, password input and submit button", () => {
    render(<LoginForm />);
    expect(screen.getByLabelText("メールアドレス")).toBeTruthy();
    expect(screen.getByLabelText("パスワード")).toBeTruthy();
    expect(screen.getByRole("button", { name: "ログイン" })).toBeTruthy();
  });

  it("password input type is password (masked)", () => {
    render(<LoginForm />);
    const input = screen.getByLabelText("パスワード") as HTMLInputElement;
    expect(input.type).toBe("password");
  });

  describe("frontend validation", () => {
    it("shows email error when email is empty on submit", async () => {
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      expect(
        screen.getByText("メールアドレスを正しく入力してください")
      ).toBeTruthy();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it("shows email error when email format is invalid", async () => {
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(screen.getByLabelText("メールアドレス"), "invalid-email");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      expect(
        screen.getByText("メールアドレスを正しく入力してください")
      ).toBeTruthy();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it("shows password error when password is empty", async () => {
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      expect(screen.getByText("パスワードを入力してください")).toBeTruthy();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it("shows password error when password is shorter than 8 characters", async () => {
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "short");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      expect(screen.getByText("パスワードを入力してください")).toBeTruthy();
      expect(mockLogin).not.toHaveBeenCalled();
    });
  });

  describe("successful login", () => {
    it("calls login API and navigates to / on success", async () => {
      mockLogin.mockResolvedValue({
        user: {
          id: "usr_1",
          email: "test@example.com",
          displayName: "テスト ユーザー",
        },
      });
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith(
          "test@example.com",
          "password123"
        );
        expect(mockPush).toHaveBeenCalledWith("/");
      });
    });

    it("can submit with Enter key", async () => {
      mockLogin.mockResolvedValue({
        user: { id: "usr_1", email: "test@example.com", displayName: "Test" },
      });
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(
        screen.getByLabelText("パスワード"),
        "password123{Enter}"
      );
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalled();
      });
    });
  });

  describe("error handling", () => {
    it("shows INVALID_CREDENTIALS error, clears password, keeps email", async () => {
      mockLogin.mockRejectedValue(
        new ApiError(
          401,
          "INVALID_CREDENTIALS",
          "メールアドレスまたはパスワードが違います"
        )
      );
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "wrongpassword");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        expect(
          screen.getByText("メールアドレスまたはパスワードが違います")
        ).toBeTruthy();
      });
      expect(
        (screen.getByLabelText("パスワード") as HTMLInputElement).value
      ).toBe("");
      expect(
        (screen.getByLabelText("メールアドレス") as HTMLInputElement).value
      ).toBe("test@example.com");
    });

    it("shows CSRF_FAILED error message", async () => {
      mockLogin.mockRejectedValue(
        new ApiError(403, "CSRF_FAILED", "再読み込みして再度お試しください")
      );
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        expect(
          screen.getByText("再読み込みして再度お試しください")
        ).toBeTruthy();
      });
    });

    it("shows generic error for server errors", async () => {
      mockLogin.mockRejectedValue(
        new ApiError(
          500,
          "INTERNAL_SERVER_ERROR",
          "時間をおいて再度お試しください"
        )
      );
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        expect(
          screen.getByText("時間をおいて再度お試しください")
        ).toBeTruthy();
      });
    });

    it("shows generic error for unexpected exceptions", async () => {
      mockLogin.mockRejectedValue(new Error("network error"));
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        expect(
          screen.getByText("時間をおいて再度お試しください")
        ).toBeTruthy();
      });
    });
  });

  describe("submit state", () => {
    it("disables submit button and shows loading text while submitting", async () => {
      let resolveLogin!: (value: unknown) => void;
      mockLogin.mockReturnValue(
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
      );
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        const btn = screen.getByRole("button", { name: "ログイン中..." });
        expect(btn).toBeTruthy();
        expect((btn as HTMLButtonElement).disabled).toBe(true);
      });
      resolveLogin({ user: { id: "1", email: "a@example.com", displayName: "T" } });
    });

    it("does not submit twice when button is clicked rapidly", async () => {
      let resolveLogin!: (value: unknown) => void;
      mockLogin.mockReturnValue(
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
      );
      render(<LoginForm />);
      const user = userEvent.setup();
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "test@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));
      await waitFor(() => {
        expect(screen.getByRole("button", { name: "ログイン中..." })).toBeTruthy();
      });
      // Second click while submitting — login should not be called again
      await user.click(screen.getByRole("button", { name: "ログイン中..." }));
      expect(mockLogin).toHaveBeenCalledTimes(1);
      resolveLogin({ user: { id: "1", email: "a@example.com", displayName: "T" } });
    });
  });
});
