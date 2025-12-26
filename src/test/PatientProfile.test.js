import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import PatientProfile from "../pages/homepage/HomeDashborad/PatientProfile";
import { getProfile } from "../api/patients/patientService";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
}));

// Mock API
jest.mock("../api/patients/patientService", () => ({
    getProfile: jest.fn(),
}));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    User: () => <span>User</span>,
    Mail: () => <span>Mail</span>,
    Calendar: () => <span>Calendar</span>,
    MapPin: () => <span>MapPin</span>,
    Activity: () => <span>Activity</span>,
    Edit: () => <span>Edit</span>,
    Phone: () => <span>Phone</span>,
    Clock: () => <span>Clock</span>,
}));

// Mock avatar utils
jest.mock("../utils/avatarUtils", () => ({
    getInitials: (name) => name.split(" ").map(n => n[0]).join(""),
    getColor: () => "bg-blue-500",
}));

describe("PatientProfile Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("renders loading state", () => {
        getProfile.mockImplementation(() => new Promise(() => { })); // Never resolves
        render(<PatientProfile />);

        const spinner = document.querySelector(".animate-spin");
        expect(spinner).toBeInTheDocument();
    });

    test("renders patient profile data", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
                mobile: "1234567890",
                role: "patient",
            },
            dob: "1990-01-01",
            gender: "male",
            address: "123 Main St",
            createdAt: "2023-01-01",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<PatientProfile />);

        await waitFor(() => {
            expect(screen.getByText("John Doe")).toBeInTheDocument();
            expect(screen.getByText("john@example.com")).toBeInTheDocument();
            expect(screen.getByText("1234567890")).toBeInTheDocument();
            expect(screen.getByText("male")).toBeInTheDocument();
            expect(screen.getByText("123 Main St")).toBeInTheDocument();
        });
    });

    test("calculates and displays age correctly", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            dob: "1990-01-01",
            createdAt: "2023-01-01",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<PatientProfile />);

        await waitFor(() => {
            // Age should be calculated from DOB (approximately 34-35 years depending on current date)
            expect(screen.getByText(/Years/)).toBeInTheDocument();
        });
    });

    test("navigates to edit profile page", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            createdAt: "2023-01-01",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<PatientProfile />);

        await waitFor(() => {
            expect(screen.getByText("Edit Profile")).toBeInTheDocument();
        });

        const editButton = screen.getByText("Edit Profile");
        fireEvent.click(editButton);

        expect(mockedNavigate).toHaveBeenCalledWith("/home/patient/profile/edit");
    });

    test("navigates to login on logout", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            createdAt: "2023-01-01",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<PatientProfile />);

        await waitFor(() => {
            expect(screen.getByText("Logout")).toBeInTheDocument();
        });

        const logoutButton = screen.getByText("Logout");
        fireEvent.click(logoutButton);

        expect(mockedNavigate).toHaveBeenCalledWith("/login");
    });

    test("displays 'Not provided' for missing fields", async () => {
        const mockProfile = {
            user: {
                name: "John Doe",
                email: "john@example.com",
            },
            createdAt: "2023-01-01",
        };
        getProfile.mockResolvedValue(mockProfile);

        render(<PatientProfile />);

        await waitFor(() => {
            const notProvidedElements = screen.getAllByText("Not provided");
            expect(notProvidedElements.length).toBeGreaterThan(0);
        });
    });

    test("handles API error gracefully", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        getProfile.mockRejectedValue(new Error("API Error"));

        render(<PatientProfile />);

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalled();
        });

        consoleSpy.mockRestore();
    });
});
