import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Prescriptions from "../pages/homepage/HomeDashborad/Prescriptions";
import { API } from "../api/authservices/authservice";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
    useOutletContext: () => ({ searchQuery: "" }),
}));

// Mock API
jest.mock("../api/authservices/authservice", () => ({
    API: {
        get: jest.fn(),
    },
}));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    FileText: () => <span data-testid="file-icon">FileText</span>,
    Calendar: () => <span>Calendar</span>,
    ChevronRight: () => <span>ChevronRight</span>,
    User: () => <span>User</span>,
}));

describe("Prescriptions Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("renders prescriptions list", async () => {
        const mockPrescriptions = [
            {
                _id: "p1",
                date: "2023-10-27",
                doctor: {
                    name: "Dr. Smith",
                    specialization: "Cardiology",
                },
                appointment: {
                    hospital: {
                        name: "City Hospital",
                    },
                },
                reason: "Chest pain",
            },
        ];
        API.get.mockResolvedValue({ data: mockPrescriptions });

        render(<Prescriptions />);

        await waitFor(() => {
            expect(screen.getByText("My Prescriptions")).toBeInTheDocument();
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
            expect(screen.getByText("Cardiology")).toBeInTheDocument();
            expect(screen.getByText("City Hospital")).toBeInTheDocument();
        });
    });

    test("handles empty prescriptions", async () => {
        API.get.mockResolvedValue({ data: [] });

        render(<Prescriptions />);

        await waitFor(() => {
            expect(screen.getByText("No prescriptions found.")).toBeInTheDocument();
        });
    });

    test("handles API error", async () => {
        API.get.mockRejectedValue(new Error("API Error"));

        render(<Prescriptions />);

        await waitFor(() => {
            expect(screen.getByText("no previous prescriptions.")).toBeInTheDocument();
        });
    });

    test("navigates to prescription detail on click", async () => {
        const mockPrescriptions = [
            {
                _id: "p1",
                date: "2023-10-27",
                doctor: {
                    name: "Dr. Smith",
                    specialization: "Cardiology",
                },
                appointment: {
                    hospital: {
                        name: "City Hospital",
                    },
                },
                reason: "Chest pain",
            },
        ];
        API.get.mockResolvedValue({ data: mockPrescriptions });

        render(<Prescriptions />);

        await waitFor(() => {
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
        });

        const prescriptionCard = screen.getByText("Dr. Smith").closest("div");
        fireEvent.click(prescriptionCard);

        expect(mockedNavigate).toHaveBeenCalledWith("/home/prescriptions/p1");
    });

    test("filters prescriptions based on search query", async () => {
        const mockPrescriptions = [
            {
                _id: "p1",
                date: "2023-10-27",
                doctor: {
                    name: "Dr. Smith",
                    specialization: "Cardiology",
                },
                appointment: {
                    hospital: {
                        name: "City Hospital",
                    },
                },
                reason: "Chest pain",
            },
            {
                _id: "p2",
                date: "2023-10-28",
                doctor: {
                    name: "Dr. Johnson",
                    specialization: "Neurology",
                },
                appointment: {
                    hospital: {
                        name: "General Hospital",
                    },
                },
                reason: "Headache",
            },
        ];

        // Mock useOutletContext to return a search query
        jest.spyOn(require("react-router-dom"), "useOutletContext").mockReturnValue({
            searchQuery: "Smith",
        });

        API.get.mockResolvedValue({ data: mockPrescriptions });

        render(<Prescriptions />);

        await waitFor(() => {
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
            expect(screen.queryByText("Dr. Johnson")).not.toBeInTheDocument();
        });
    });
});
