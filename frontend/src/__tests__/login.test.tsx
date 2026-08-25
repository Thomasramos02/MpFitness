import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import LoginPage from "@/app/login/page";

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    signIn: jest.fn(),
    isAuthenticated: false,
    isBootstrapping: false,
  }),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

describe("OAuth2 Login", () => {
  beforeEach(() => {
    // reset location
    // @ts-ignore
    delete window.location;
    // @ts-ignore
    window.location = { href: "" };
  });

  test("Google button redirects to /oauth2/authorization/google", () => {
    render(<LoginPage />);
    const googleButton = screen.getByText("Google");
    fireEvent.click(googleButton);

    expect(window.location.href).toContain("/oauth2/authorization/google");
  });
});
