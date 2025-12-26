import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import HelpDeskProfile from "../pages/helpdesk/HelpDeskProfile";
import helpdeskService from "../api/helpdesk/helpdeskService";
import { useNavigate } from "react-router-dom";

// Mock dependencies
jest.mock("../api/helpdesk/helpdeskService");
jest.mock("../api/authservices/authservice", () => ({
    API: {},
}));
jest.mock("react-router-dom", () => ({
    useNavigate: jest.fn(),
}));

describe("HelpDeskProfile Component", () => {
    const mockProfile = {
        name: "John Helpdesk",
        email: "john@helpdesk.com",
        mobile: "1234567890",
        avatar: "http://example.com/avatar.jpg",
    };

    const mockNavigate = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        useNavigate.mockReturnValue(mockNavigate);
        helpdeskService.me.mockResolvedValue(mockProfile);
    });

    test("renders loading state initially", async () => {
        helpdeskService.me.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(mockProfile), 100)));
        render(<HelpDeskProfile />);
        const spinner = document.querySelector(".animate-spin");
        expect(spinner).toBeInTheDocument();

        expect(await screen.findByText("John Helpdesk")).toBeInTheDocument();
    });

    test("renders profile data correctly", async () => {
        render(<HelpDeskProfile />);

        expect(await screen.findByText("John Helpdesk")).toBeInTheDocument();
        expect(screen.getByText("john@helpdesk.com")).toBeInTheDocument();
        expect(screen.getByText("1234567890")).toBeInTheDocument();
        const frontDeskElements = screen.getAllByText("Front Desk");
        expect(frontDeskElements.length).toBeGreaterThan(0);
        expect(screen.getByAltText("Profile")).toHaveAttribute("src", "http://example.com/avatar.jpg");
    });

    test("renders initials when avatar is missing", async () => {
        helpdeskService.me.mockResolvedValue({ ...mockProfile, avatar: null });
        render(<HelpDeskProfile />);

        expect(await screen.findByText("JH")).toBeInTheDocument();
        expect(screen.queryByAltText("Profile")).not.toBeInTheDocument();
    });

    test("handles default values for missing profile data", async () => {
        helpdeskService.me.mockResolvedValue({});
        render(<HelpDeskProfile />);

        expect(await screen.findByText("HelpDesk User")).toBeInTheDocument();
        const notProvidedElements = screen.getAllByText("Not provided");
        expect(notProvidedElements.length).toBeGreaterThan(0);
    });

    test("navigates to edit page on button click", async () => {
        render(<HelpDeskProfile />);
        await screen.findByText("John Helpdesk");

        const editBtn = screen.getByText("Edit Profile");
        fireEvent.click(editBtn);

        expect(mockNavigate).toHaveBeenCalledWith("/helpdesk/profile/edit");
    });

    test("handles API error gracefully", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        helpdeskService.me.mockRejectedValue(new Error("Fetch error"));
        render(<HelpDeskProfile />);

        // Wait for potential error handling or just ensure it doesn't crash
        // Since the component stays in loading state on error, we can check for spinner
        const spinner = document.querySelector(".animate-spin");
        expect(spinner).toBeInTheDocument();

        consoleSpy.mockRestore();
    });
});
