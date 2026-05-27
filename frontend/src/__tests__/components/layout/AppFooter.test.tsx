import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AppFooter from "../../../components/layout/AppFooter";

describe("AppFooter", () => {
  it("renders copyright with current year", () => {
    render(<AppFooter />);
    const year = new Date().getFullYear();
    expect(screen.getByText(`© ${year} Task Management`)).toBeTruthy();
  });

  it("renders version string", () => {
    render(<AppFooter />);
    expect(screen.getByText(/^v\d/)).toBeTruthy();
  });

  it("renders as a footer element", () => {
    render(<AppFooter />);
    expect(screen.getByRole("contentinfo")).toBeTruthy();
  });
});
