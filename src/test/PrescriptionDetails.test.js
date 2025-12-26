import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import PrescriptionDetails from "../pages/homepage/HomeDashborad/PrescriptionDetails";
import { API } from "../api/authservices/authservice";

// Mock react-router-dom
const mockedNavigate = jest.fn();
const mockParams = { id: "prescription123" };

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
    useParams: () => mockParams,
}));

// Mock API
jest.mock("../api/authservices/authservice", () => ({
    API: {
        get: jest.fn(),
    },
}));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    FileText: () => <span>FileText</span>,
    User: () => <span>User</span>,
    Calendar: () => <span>Calendar</span>,
    Activity: () => <span>Activity</span>,
    Pill: () => <span>Pill</span>,
    AlertCircle: () => <span>AlertCircle</span>,
    ArrowLeft: () => <span>ArrowLeft</span>,
    CheckCircle: () => <span>CheckCircle</span>,
    Clock: () => <span>Clock</span>,
}));

describe("PrescriptionDetails Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("renders loading state", () => {
        API.get.mockImplementation(() => new Promise(() => { })); // Never resolves
        render(<PrescriptionDetails />);

        const spinner = document.querySelector(".animate-spin");
        expect(spinner).toBeInTheDocument();
    });

    test("renders prescription details", async () => {
        const mockPrescription = {
            _id: "prescription123",
            doctor: {
                name: "Dr. Smith",
                specialization: "Cardiology",
            },
            appointment: {
                hospital: {
                    name: "City Hospital",
                    address: "123 Main St",
                },
            },
            date: "2023-10-27",
            reason: "Chest pain",
            medicines: ["Aspirin 100mg", "Atorvastatin 20mg"],
            follow_up: "2 weeks",
            diet_advice: "Low sodium diet",
            notes: "Take medicines after meals",
        };
        API.get.mockResolvedValue({ data: mockPrescription });

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
            expect(screen.getByText("Cardiology")).toBeInTheDocument();
            expect(screen.getByText("City Hospital")).toBeInTheDocument();
            expect(screen.getByText("123 Main St")).toBeInTheDocument();
            expect(screen.getByText("Chest pain")).toBeInTheDocument();
            expect(screen.getByText("Aspirin 100mg")).toBeInTheDocument();
            expect(screen.getByText("Atorvastatin 20mg")).toBeInTheDocument();
            expect(screen.getByText("2 weeks")).toBeInTheDocument();
            expect(screen.getByText(/Low sodium diet/)).toBeInTheDocument();
            expect(screen.getByText(/Take medicines after meals/)).toBeInTheDocument();
        });
    });

    test("handles API error", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        API.get.mockRejectedValue(new Error("API Error"));

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText("Failed to load prescription details.")).toBeInTheDocument();
            expect(screen.getByText("Go Back")).toBeInTheDocument();
        });

        consoleSpy.mockRestore();
    });

    test("navigates back on error", async () => {
        API.get.mockRejectedValue(new Error("API Error"));

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText("Go Back")).toBeInTheDocument();
        });

        const goBackButton = screen.getByText("Go Back");
        fireEvent.click(goBackButton);

        expect(mockedNavigate).toHaveBeenCalledWith(-1);
    });

    test("navigates back to prescriptions list", async () => {
        const mockPrescription = {
            _id: "prescription123",
            doctor: {
                name: "Dr. Smith",
            },
            date: "2023-10-27",
        };
        API.get.mockResolvedValue({ data: mockPrescription });

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText("Back to Prescriptions")).toBeInTheDocument();
        });

        const backButton = screen.getByText("Back to Prescriptions");
        fireEvent.click(backButton);

        expect(mockedNavigate).toHaveBeenCalledWith(-1);
    });

    test("displays message when no medications listed", async () => {
        const mockPrescription = {
            _id: "prescription123",
            doctor: {
                name: "Dr. Smith",
            },
            date: "2023-10-27",
            medicines: [],
        };
        API.get.mockResolvedValue({ data: mockPrescription });

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText("No medications listed.")).toBeInTheDocument();
        });
    });

    test("fetches prescription with correct ID", async () => {
        const mockPrescription = {
            _id: "prescription123",
            doctor: {
                name: "Dr. Smith",
            },
            date: "2023-10-27",
        };
        API.get.mockResolvedValue({ data: mockPrescription });

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(API.get).toHaveBeenCalledWith("/prescriptions/prescription123");
        });
    });

    test("displays prescription ID", async () => {
        const mockPrescription = {
            _id: "prescription123",
            doctor: {
                name: "Dr. Smith",
            },
            date: "2023-10-27",
        };
        API.get.mockResolvedValue({ data: mockPrescription });

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText(/ID: prescription123/)).toBeInTheDocument();
        });
    });

    test("handles missing optional fields gracefully", async () => {
        const mockPrescription = {
            _id: "prescription123",
            doctor: {},
            date: "2023-10-27",
        };
        API.get.mockResolvedValue({ data: mockPrescription });

        render(<PrescriptionDetails />);

        await waitFor(() => {
            expect(screen.getByText("Unknown Doctor")).toBeInTheDocument();
            expect(screen.getByText("General Physician")).toBeInTheDocument();
            expect(screen.getByText("Hospital Name Not Available")).toBeInTheDocument();
        });
    });
});
