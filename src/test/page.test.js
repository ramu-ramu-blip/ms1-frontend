// src/test/page.test.js
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import RegisterPage from "../pages/Authentication/RegisterPgae"; // ✅ correct path

// ===== MOCKS =====

// Mock react-router-dom hooks
const mockNavigate = jest.fn();
const mockLocation = { state: { consentGiven: true } };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
  NavLink: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

// Mock API functions
import { registerUser, sendOtp } from "../api/authservices/authservice"; // ✅ correct path
jest.mock("../api/authservices/authservice", () => ({
  registerUser: jest.fn(),
  sendOtp: jest.fn(),
}));

// Mock toast
import toast from "react-hot-toast";
jest.mock("react-hot-toast", () => {
  const success = jest.fn();
  const error = jest.fn();
  return {
    __esModule: true,
    default: { success, error },
    success,
    error,
  };
});

describe("RegisterPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocation.state = { consentGiven: true }; // default: consent is given
  });

  const renderComponent = () => render(<RegisterPage />);

  test("renders main form fields", () => {
    renderComponent();

    expect(screen.getByText(/Create Your Account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter full name/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Enter mobile number/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Enter email address/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Create a password/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Account/i })
    ).toBeInTheDocument();
  });

  test("shows validation errors when submitting empty form", async () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));

    expect(await screen.findByText(/Name must be 3/i)).toBeInTheDocument();
    expect(await screen.findByText(/Invalid email format/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Enter valid 10-digit mobile number/i)
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Password must start with uppercase/i)
    ).toBeInTheDocument();
  });

  test("mobile input only accepts digits and max 10 digits", () => {
    renderComponent();

    const mobileInput = screen.getByPlaceholderText(/Enter mobile number/i);

    fireEvent.change(mobileInput, {
      target: { value: "98765abc12345" }, // includes letters and >10 chars
    });

    expect(mobileInput).toHaveValue("9876512345"); // cleaned & limited
  });

  test("sendOtp is called with valid email & mobile and OTP field appears", async () => {
    sendOtp.mockResolvedValueOnce({});

    renderComponent();

    const emailInput = screen.getByPlaceholderText(/Enter email address/i);
    const mobileInput = screen.getByPlaceholderText(/Enter mobile number/i);
    const otpButton = screen.getByRole("button", { name: /OTP/i });

    fireEvent.change(emailInput, {
      target: { value: "test@example.com" },
    });
    fireEvent.change(mobileInput, {
      target: { value: "9876543210" },
    });

    fireEvent.click(otpButton);

    await waitFor(() => {
      expect(sendOtp).toHaveBeenCalledTimes(1);
      expect(sendOtp).toHaveBeenCalledWith({
        email: "test@example.com",
        mobile: "9876543210",
      });
    });

    expect(
      await screen.findByPlaceholderText(/Enter 6-digit OTP/i)
    ).toBeInTheDocument();
  });

  test("registerUser is called with form data on successful submit", async () => {
    registerUser.mockResolvedValueOnce({});

    renderComponent();

    fireEvent.change(screen.getByPlaceholderText(/Enter full name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter mobile number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Create a password/i), {
      target: { value: "Password1" }, // valid password
    });

    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledTimes(1);
    });

    expect(registerUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Test User",
        email: "test@example.com",
        mobile: "9876543210",
        password: "Password1",
        consentGiven: true,
      })
    );

    expect(toast.success).toHaveBeenCalledWith(
      "Registration Successful",
      expect.any(Object)
    );
  });

  test("shows toast error when registration fails", async () => {
    const errorMessage = "Registration Failed";
    registerUser.mockRejectedValueOnce({
      response: { data: { message: errorMessage } },
    });

    renderComponent();

    fireEvent.change(screen.getByPlaceholderText(/Enter full name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter mobile number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Create a password/i), {
      target: { value: "Password1" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledTimes(1);
    });

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(errorMessage);
    });
  });

  test("redirects to home and shows consent toast if consent is not given", async () => {
    mockLocation.state = { consentGiven: false };

    renderComponent();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Please agree to Terms & Conditions first."
      );
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });
  });
});
