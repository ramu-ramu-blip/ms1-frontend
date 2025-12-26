import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import NotificationPanel from "../components/NotificationPanel";

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    Check: () => <span>Check</span>,
    Clock: () => <span>Clock</span>,
    X: () => <span>X</span>,
    BellOff: () => <span>BellOff</span>,
}));

describe("NotificationPanel Component", () => {
    const mockNotifications = [
        {
            _id: "1",
            message: "New appointment booked",
            isRead: false,
            createdAt: "2023-10-27T10:00:00Z",
        },
        {
            _id: "2",
            message: "Appointment cancelled",
            isRead: true,
            createdAt: "2023-10-26T15:30:00Z",
        },
    ];

    const mockProps = {
        notifications: mockNotifications,
        onMarkAllRead: jest.fn(),
        onMarkRead: jest.fn(),
        onDelete: jest.fn(),
        onClose: jest.fn(),
        loading: false,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("renders notification panel with notifications", () => {
        render(<NotificationPanel {...mockProps} />);

        expect(screen.getByText("Notifications")).toBeInTheDocument();
        expect(screen.getByText("New appointment booked")).toBeInTheDocument();
        expect(screen.getByText("Appointment cancelled")).toBeInTheDocument();
    });

    test("displays loading state", () => {
        render(<NotificationPanel {...mockProps} notifications={[]} loading={true} />);

        expect(screen.getByText("Loading...")).toBeInTheDocument();
    });

    test("displays empty state when no notifications", () => {
        render(<NotificationPanel {...mockProps} notifications={[]} />);

        expect(screen.getByText("No notifications yet")).toBeInTheDocument();
    });

    test("calls onMarkAllRead when mark all read button is clicked", () => {
        render(<NotificationPanel {...mockProps} />);

        const markAllButton = screen.getByText("Mark all read");
        fireEvent.click(markAllButton);

        expect(mockProps.onMarkAllRead).toHaveBeenCalledTimes(1);
    });

    test("calls onClose when close button is clicked", () => {
        render(<NotificationPanel {...mockProps} />);

        const closeButtons = screen.getAllByText("X");
        fireEvent.click(closeButtons[0]); // First X is the close button in header

        expect(mockProps.onClose).toHaveBeenCalledTimes(1);
    });

    test("calls onMarkRead when notification is clicked", () => {
        render(<NotificationPanel {...mockProps} />);

        const notification = screen.getByText("New appointment booked");
        fireEvent.click(notification);

        expect(mockProps.onMarkRead).toHaveBeenCalledWith("1");
    });

    test("calls onDelete when delete button is clicked", () => {
        render(<NotificationPanel {...mockProps} />);

        const deleteButtons = screen.getAllByText("X");
        // Last two X buttons are delete buttons for notifications
        fireEvent.click(deleteButtons[deleteButtons.length - 1]);

        expect(mockProps.onDelete).toHaveBeenCalledWith("2");
    });

    test("does not show mark all read button when no notifications", () => {
        render(<NotificationPanel {...mockProps} notifications={[]} />);

        expect(screen.queryByText("Mark all read")).not.toBeInTheDocument();
    });

    test("displays notification timestamps", () => {
        render(<NotificationPanel {...mockProps} />);

        // Check that Clock icons are rendered (indicating timestamps are shown)
        const clockIcons = screen.getAllByText("Clock");
        expect(clockIcons.length).toBeGreaterThan(0);
    });
});
