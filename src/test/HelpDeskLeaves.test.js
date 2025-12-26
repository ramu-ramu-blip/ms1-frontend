import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import HelpDeskLeaves from "../pages/helpdesk/HelpDeskLeaves";
import { API } from "../api/authservices/authservice";
import toast from "react-hot-toast";

// Mock dependencies
jest.mock("../api/authservices/authservice", () => ({
    API: {
        get: jest.fn(),
        patch: jest.fn(),
    },
}));
jest.mock("react-hot-toast");

describe("HelpDeskLeaves Component", () => {
    const mockLeaves = [
        {
            _id: "leave1",
            doctorId: { name: "Dr. Smith" },
            startDate: "2025-12-10",
            endDate: "2025-12-12",
            reason: "Personal",
            status: "pending",
        },
        {
            _id: "leave2",
            doctorId: { name: "Dr. Adams" },
            startDate: "2025-12-15",
            endDate: "2025-12-16",
            reason: "Sick",
            status: "approved",
        },
    ];

    beforeEach(() => {
        jest.clearAllMocks();
        API.get.mockResolvedValue({ data: mockLeaves });
        API.patch.mockResolvedValue({});
    });

    test("renders loading state initially", async () => {
        API.get.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ data: mockLeaves }), 100)));
        render(<HelpDeskLeaves />);
        expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument());
    });

    test("renders leaves correctly after fetching", async () => {
        render(<HelpDeskLeaves />);
        await waitFor(() => {
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
            expect(screen.getByText("Dr. Adams")).toBeInTheDocument();
            expect(screen.getByText("Personal")).toBeInTheDocument();
            expect(screen.getByText("Sick")).toBeInTheDocument();
        });
    });

    test("handles empty leaves state", async () => {
        API.get.mockResolvedValue({ data: [] });
        render(<HelpDeskLeaves />);
        await waitFor(() => {
            expect(screen.getByText(/No leave requests found/i)).toBeInTheDocument();
        });
    });

    test("handles approve leave action", async () => {
        render(<HelpDeskLeaves />);
        await waitFor(() => screen.getByText("Dr. Smith"));

        const approveBtn = screen.getByTitle("Approve");
        fireEvent.click(approveBtn);

        await waitFor(() => {
            expect(API.patch).toHaveBeenCalledWith("/leaves/leave1/status", { status: "approved" });
            expect(toast.success).toHaveBeenCalledWith("Leave request approved");
            expect(API.get).toHaveBeenCalledTimes(2); // Initial fetch + fetch after update
        });
    });

    test("handles reject leave action", async () => {
        render(<HelpDeskLeaves />);
        await waitFor(() => screen.getByText("Dr. Smith"));

        const rejectBtn = screen.getByTitle("Reject");
        fireEvent.click(rejectBtn);

        await waitFor(() => {
            expect(API.patch).toHaveBeenCalledWith("/leaves/leave1/status", { status: "rejected" });
            expect(toast.success).toHaveBeenCalledWith("Leave request rejected");
            expect(API.get).toHaveBeenCalledTimes(2); // Initial fetch + fetch after update
        });
    });

    test("handles API error on fetch", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        API.get.mockRejectedValue(new Error("Fetch error"));
        render(<HelpDeskLeaves />);

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith("Failed to load leave requests");
        });
        consoleSpy.mockRestore();
    });

    test("handles API error on status update", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        render(<HelpDeskLeaves />);
        await waitFor(() => screen.getByText("Dr. Smith"));

        API.patch.mockRejectedValue(new Error("Update error"));

        const approveBtn = screen.getByTitle("Approve");
        fireEvent.click(approveBtn);

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith("Failed to update status");
        });
        consoleSpy.mockRestore();
    });
});
