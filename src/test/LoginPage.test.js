// src/test/LoginPage.test.js

import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";

import LoginPage from "../pages/Authentication/LoginPage"; // ✅ adjust if your path is different
import { loginUser, forgotpasssword } from "../../api/authservices/authservice";
import toast from "react-hot-toast";

// 🔹 Mock react-router-dom (useNavigate + NavLink)
const mockedNavigate = jest.fn();

jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockedNavigate,
    NavLink: ({ children, ...props }) => <a {...props}>{children}</a>,
  };
});

// 🔹 Mock API functions
jest.mock("../../api/authservices/authservice", () => ({
  loginUser: jest.fn(),
  forgotpasssword: jest.fn(),
}));

// 🔹 Mock toast
jest.mock("react-hot-toast", () => {
  const success = jest.fn();
  const error = jest.fn();
  const toast = { success, error };
  return {
    __esModule: true,
    default: toast,
  };
});

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders login form fields and Sign In button", () => {
    render(<LoginPage />);

    expect(
      screen.getByPlaceholderText(/enter mobile number or doctor id/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/enter your password/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  test("shows validation error for identifier when submitting empty form", async () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    // Component shows identifier error; password error text is not rendered in DOM snapshot
    const identifierError = await screen.findByText(
      /enter mobile number or doctor id\./i
    );
    expect(identifierError).toBeInTheDocument();
  });

  test("calls loginUser and navigates to doctor dashboard on successful login", async () => {
    loginUser.mockResolvedValueOnce({
      user: { role: "doctor" },
    });

    render(<LoginPage />);

    const identifierInput = screen.getByPlaceholderText(
      /enter mobile number or doctor id/i
    );
    const passwordInput = screen.getByPlaceholderText(
      /enter your password/i
    );
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    fireEvent.change(identifierInput, { target: { value: "9876543210" } });
    fireEvent.change(passwordInput, { target: { value: "123456" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(loginUser).toHaveBeenCalledWith({
        identifier: "9876543210",
        password: "123456",
      });
    });

    expect(mockedNavigate).toHaveBeenCalledWith("/doctor");
    expect(toast.success).toHaveBeenCalledWith("Login successful!");
  });

  test("shows server error message when login fails", async () => {
    loginUser.mockRejectedValueOnce({
      response: { data: { message: "Invalid credentials" } },
    });

    render(<LoginPage />);

    fireEvent.change(
      screen.getByPlaceholderText(/enter mobile number or doctor id/i),
      { target: { value: "9876543210" } }
    );
    fireEvent.change(
      screen.getByPlaceholderText(/enter your password/i),
      { target: { value: "123456" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText(/invalid credentials/i)
    ).toBeInTheDocument();
  });

  test("switches to Forgot Password view when clicking 'Forgot Password?'", () => {
    render(<LoginPage />);

    fireEvent.click(
      screen.getByRole("button", { name: /forgot password\?/i })
    );

    expect(
      screen.getByText(/forgot password/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/enter your email to receive a password reset link\./i)
    ).toBeInTheDocument();
  });

  test("does not call forgotpasssword API on invalid email in forgot password form", () => {
    render(<LoginPage />);

    // open forgot password form
    fireEvent.click(
      screen.getByRole("button", { name: /forgot password\?/i })
    );

    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    fireEvent.change(emailInput, { target: { value: "not-an-email" } });

    fireEvent.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    // validateFp() fails, so API must NOT be called
    expect(forgotpasssword).not.toHaveBeenCalled();
  });

  test("calls forgotpasssword and shows success message on valid email", async () => {
    forgotpasssword.mockResolvedValueOnce({
      message: "Reset link sent.",
    });

    render(<LoginPage />);

    // open forgot password form
    fireEvent.click(
      screen.getByRole("button", { name: /forgot password\?/i })
    );

    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });

    fireEvent.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(forgotpasssword).toHaveBeenCalledWith({
        email: "test@example.com",
      });
    });

    expect(
      await screen.findByText(/reset link sent\./i)
    ).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith(
      "Reset link sent to your email",
      { duration: 2000 }
    );
  });
});
