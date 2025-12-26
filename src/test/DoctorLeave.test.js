import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import DoctorLeave from "../pages/homepage/DoctorDashBoard/DoctorLeave";
import { API } from "../api/authservices/authservice";

// Mock API
jest.mock("../api/authservices/authservice", () => ({
    API: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));

// Mock toast
jest.mock("react-hot-toast", () => ({
    toast: {
        success: jest.fn(),
        error: jest.fn(),
        loading: jest.fn(),
    },
}));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    Calendar: () => <span>Calendar</span>,
    CheckCircle: () => <span>CheckCircle</span>,
    XCircle: () => <span>XCircle</span>,
    Clock: () => <span>Clock</span>,
    Plus: () => <span>Plus</span>,
}));

describe("DoctorLeave Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        API.get.mockResolvedValue({ data: [] });
    });

    test("renders doctor leave page", async () => {
        render(<DoctorLeave />);

        await waitFor(() => {
            expect(API.get).toHaveBeenCalledWith("/leaves");
        });
    });

    test("displays empty state when no leaves", async () => {
        render(<DoctorLeave />);

        await waitFor(() => {
            expect(screen.getByText(/no leave requests/i)).toBeInTheDocument();
        });
    });
});
