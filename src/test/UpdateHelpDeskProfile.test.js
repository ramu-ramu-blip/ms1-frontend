import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import UpdateHelpDeskProfile from "../pages/helpdesk/UpdateHelpDeskProfile";
import helpdeskService from "../api/helpdesk/helpdeskService";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Mock dependencies
jest.mock("../api/helpdesk/helpdeskService");
jest.mock("../api/authservices/authservice", () => ({
    API: {},
}));
jest.mock("react-hot-toast");
jest.mock("react-router-dom", () => ({
    useNavigate: jest.fn(),
}));

describe("UpdateHelpDeskProfile Component", () => {
    const mockProfile = {
        name: "John Helpdesk",
        email: "john@helpdesk.com",
        mobile: "1234567890",
    };

    const mockNavigate = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        useNavigate.mockReturnValue(mockNavigate);
        helpdeskService.me.mockResolvedValue(mockProfile);
        helpdeskService.updateMe.mockResolvedValue({});
    });

    test("renders form with pre-filled data", async () => {
        render(<UpdateHelpDeskProfile />);

        await waitFor(() => {
            expect(screen.getByDisplayValue("John Helpdesk")).toBeInTheDocument();
            expect(screen.getByDisplayValue("john@helpdesk.com")).toBeInTheDocument();
            expect(screen.getByDisplayValue("1234567890")).toBeInTheDocument();
        });
    });

    test("updates form state on input change", async () => {
        render(<UpdateHelpDeskProfile />);
        await waitFor(() => screen.getByDisplayValue("John Helpdesk"));

        const nameInput = screen.getByDisplayValue("John Helpdesk");
        fireEvent.change(nameInput, { target: { value: "Jane Helpdesk" } });

        expect(screen.getByDisplayValue("Jane Helpdesk")).toBeInTheDocument();
    });

    test("submits form successfully", async () => {
        render(<UpdateHelpDeskProfile />);
        await waitFor(() => screen.getByDisplayValue("John Helpdesk"));

        const nameInput = screen.getByDisplayValue("John Helpdesk");
        fireEvent.change(nameInput, { target: { value: "Jane Helpdesk" } });

        const submitBtn = screen.getByText("Save Changes");
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(helpdeskService.updateMe).toHaveBeenCalledWith({
                name: "Jane Helpdesk",
                email: "john@helpdesk.com",
                mobile: "1234567890",
            });
            expect(toast.success).toHaveBeenCalledWith("Profile updated");
            expect(mockNavigate).toHaveBeenCalledWith("/helpdesk/profile");
        });
    });

    test("handles submission error", async () => {
        helpdeskService.updateMe.mockRejectedValue(new Error("Update failed"));
        render(<UpdateHelpDeskProfile />);
        await waitFor(() => screen.getByDisplayValue("John Helpdesk"));

        const submitBtn = screen.getByText("Save Changes");
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith("Update failed");
        });
    });

    test("navigates back on button click", async () => {
        render(<UpdateHelpDeskProfile />);
        const backBtn = screen.getByText("Back to Profile");
        fireEvent.click(backBtn);
        expect(mockNavigate).toHaveBeenCalledWith("/helpdesk/profile");
    });
});
