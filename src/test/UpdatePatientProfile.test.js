import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import UpdatePatientProfile from "../pages/homepage/HomeDashborad/UpdatePatientProfile";
import { getProfile, updateProfile } from "../api/patients/patientService";
import toast from "react-hot-toast";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
}));

// Mock API
jest.mock("../api/patients/patientService", () => ({
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
}));

// Mock toast
jest.mock("react-hot-toast", () => ({
    success: jest.fn(),
    error: jest.fn(),
}));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    Save: () => <span>Save</span>,
    ArrowLeft: () => <span>ArrowLeft</span>,
}));

describe("UpdatePatientProfile Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("loads and displays profile data", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
                mobile: "1234567890",
            },
            dob: "1990-01-01T00:00:00Z",
            gender: "male",
            address: "123 Main St",
            age: 34,
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
            expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
            expect(screen.getByDisplayValue("1234567890")).toBeInTheDocument();
            expect(screen.getByDisplayValue("123 Main St")).toBeInTheDocument();
        });
    });

    test("updates form fields", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            dob: "1990-01-01T00:00:00Z",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
        });

        const nameInput = screen.getByPlaceholderText("Enter your name");
        fireEvent.change(nameInput, { target: { value: "Jane Doe" } });

        expect(nameInput.value).toBe("Jane Doe");
    });

    test("submits form successfully", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
                mobile: "1234567890",
            },
            dob: "1990-01-01T00:00:00Z",
            gender: "male",
            address: "123 Main St",
        };
        getProfile.mockResolvedValue(mockProfile);
        updateProfile.mockResolvedValue({});

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
        });

        const submitButton = screen.getByText("Save Changes");
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(updateProfile).toHaveBeenCalled();
            expect(toast.success).toHaveBeenCalledWith("Profile updated");
            expect(mockedNavigate).toHaveBeenCalledWith("/home/patient/profile");
        });
    });

    test("handles update error", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            dob: "1990-01-01T00:00:00Z",
        };
        getProfile.mockResolvedValue(mockProfile);
        updateProfile.mockRejectedValue({ message: "Update failed" });

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
        });

        const submitButton = screen.getByText("Save Changes");
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith("Update failed");
        });
    });

    test("navigates back to profile", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            dob: "1990-01-01T00:00:00Z",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            expect(screen.getByText("Back to Profile")).toBeInTheDocument();
        });

        const backButton = screen.getByText("Back to Profile");
        fireEvent.click(backButton);

        expect(mockedNavigate).toHaveBeenCalledWith("/home/patient/profile");
    });

    test("disables submit button while loading", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            dob: "1990-01-01T00:00:00Z",
        };
        getProfile.mockResolvedValue(mockProfile);
        updateProfile.mockImplementation(() => new Promise(() => { })); // Never resolves

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
        });

        const submitButton = screen.getByText("Save Changes");
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText("Saving Changes...")).toBeInTheDocument();
            const button = screen.getByRole("button", { name: /Saving Changes/i });
            expect(button).toBeDisabled();
        });
    });

    test("calculates age from DOB", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            dob: "1990-01-01T00:00:00Z",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<UpdatePatientProfile />);

        await waitFor(() => {
            const ageInput = screen.getByPlaceholderText("Calculated from DOB");
            // Age should be calculated (approximately 34-35 depending on current date)
            expect(ageInput.value).toBeTruthy();
            expect(ageInput).toHaveAttribute("readOnly");
        });
    });
});
