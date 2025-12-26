import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import DoctorCalendar from "../pages/homepage/DoctorDashBoard/DoctorCalendar";
import { getCalendarStats, getAppointmentsByDate } from "../api/doctors/doctorService";
import toast from "react-hot-toast";

// Mock API functions
jest.mock("../api/doctors/doctorService", () => ({
    getCalendarStats: jest.fn(),
    getAppointmentsByDate: jest.fn(),
}));

// Mock toast
jest.mock("react-hot-toast", () => ({
    success: jest.fn(),
    error: jest.fn(),
    loading: jest.fn(),
}));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    ChevronLeft: () => <span>ChevronLeft</span>,
    ChevronRight: () => <span>ChevronRight</span>,
    Calendar: () => <span>Calendar</span>,
    Clock: () => <span>Clock</span>,
    MapPin: () => <span>MapPin</span>,
    User: () => <span>User</span>,
    Activity: () => <span>Activity</span>,
}));

describe("DoctorCalendar Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        getCalendarStats.mockResolvedValue({
            totalAppointments: 10,
            confirmedAppointments: 5,
            pendingAppointments: 3,
            cancelledAppointments: 2,
        });
        getAppointmentsByDate.mockResolvedValue([]);
    });

    test("renders calendar component", async () => {
        render(<DoctorCalendar />);

        await waitFor(() => {
            expect(screen.getByText("ChevronLeft")).toBeInTheDocument();
            expect(screen.getByText("ChevronRight")).toBeInTheDocument();
        });
    });

    test("fetches calendar stats on mount", async () => {
        render(<DoctorCalendar />);

        await waitFor(() => {
            expect(getCalendarStats).toHaveBeenCalled();
        });
    });

    test("displays calendar stats", async () => {
        render(<DoctorCalendar />);

        await waitFor(() => {
            expect(screen.getByText("10")).toBeInTheDocument(); // Total appointments
        });
    });

    test("navigates to next month", async () => {
        render(<DoctorCalendar />);

        await waitFor(() => {
            const nextButton = screen.getByText("ChevronRight").closest("button");
            fireEvent.click(nextButton);
        });

        // Calendar should update (stats should be fetched again)
        await waitFor(() => {
            expect(getCalendarStats).toHaveBeenCalledTimes(2);
        });
    });

    test("navigates to previous month", async () => {
        render(<DoctorCalendar />);

        await waitFor(() => {
            const prevButton = screen.getByText("ChevronLeft").closest("button");
            fireEvent.click(prevButton);
        });

        await waitFor(() => {
            expect(getCalendarStats).toHaveBeenCalledTimes(2);
        });
    });

    test("handles API error gracefully", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        getCalendarStats.mockRejectedValue(new Error("API Error"));

        render(<DoctorCalendar />);

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalled();
        });

        consoleSpy.mockRestore();
    });
});
