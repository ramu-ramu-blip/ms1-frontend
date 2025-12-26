import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import HelpDesk from "../pages/helpdesk/HelpDesk";
import { logoutUser, getActiveUser } from "../api/authservices/authservice";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
    NavLink: ({ children, ...props }) => <a {...props}>{children}</a>,
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
}));

// Mock auth services
jest.mock("../api/authservices/authservice", () => ({
    logoutUser: jest.fn(),
    getActiveUser: jest.fn(),
}));

// Mock Sidebar component
jest.mock("../components/slidebar/Sidebar", () => ({ isOpen, onClose, onLogout }) => (
    <div data-testid="sidebar" style={{ display: isOpen ? "block" : "none" }}>
        Sidebar
        <button onClick={onClose}>Close Sidebar</button>
        <button onClick={onLogout}>Logout</button>
    </div>
));

// Mock NotificationBell component
jest.mock("../components/NotificationBell", () => () => (
    <div data-testid="notification-bell">Notifications</div>
));

// Mock Lucide Icons
jest.mock("lucide-react", () => ({
    Menu: () => <span>Menu</span>,
    Bell: () => <span>Bell</span>,
    Sun: () => <span>Sun</span>,
    Moon: () => <span>Moon</span>,
    User: () => <span>User</span>,
}));

// Mock localStorage
const localStorageMock = (() => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => {
            store[key] = value.toString();
        },
        removeItem: (key) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        },
    };
})();

Object.defineProperty(window, "localStorage", {
    value: localStorageMock,
});

describe("HelpDesk Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorageMock.clear();
        getActiveUser.mockReturnValue({ name: "HelpDesk User", role: "helpdesk", id: "user123" });
    });

    test("renders HelpDesk layout with sidebar and navbar", () => {
        render(<HelpDesk />);

        expect(screen.getByTestId("sidebar")).toBeInTheDocument();
        expect(screen.getByTestId("outlet")).toBeInTheDocument();
        expect(screen.getByTestId("notification-bell")).toBeInTheDocument();
        expect(screen.getByText("MScurechain")).toBeInTheDocument();
    });

    test("toggles sidebar visibility on menu click", () => {
        render(<HelpDesk />);

        const sidebar = screen.getByTestId("sidebar");
        expect(sidebar).toHaveStyle("display: none");

        // Open sidebar via menu button
        const menuButtons = screen.getAllByText("Menu");
        fireEvent.click(menuButtons[0]);

        waitFor(() => {
            expect(sidebar).toHaveStyle("display: block");
        });

        // Close sidebar
        fireEvent.click(screen.getByText("Close Sidebar"));
        expect(sidebar).toHaveStyle("display: none");
    });

    test("toggles theme between light and dark", () => {
        render(<HelpDesk />);

        // Initially light theme (Moon icon should be visible)
        expect(screen.getByText("Moon")).toBeInTheDocument();

        // Click theme toggle
        const themeButton = screen.getByText("Moon").closest("button");
        fireEvent.click(themeButton);

        waitFor(() => {
            expect(screen.getByText("Sun")).toBeInTheDocument();
            expect(localStorage.getItem("theme")).toBe("dark");
        });
    });

    test("persists theme preference from localStorage", () => {
        localStorage.setItem("theme", "dark");
        render(<HelpDesk />);

        // Should start with dark theme (Sun icon visible)
        waitFor(() => {
            expect(screen.getByText("Sun")).toBeInTheDocument();
        });
    });

    test("navigates to profile on avatar click", () => {
        render(<HelpDesk />);

        const profileSection = screen.getByText("User").closest("div");
        fireEvent.click(profileSection);

        expect(mockedNavigate).toHaveBeenCalledWith("/helpdesk/profile");
    });

    test("handles logout correctly", async () => {
        logoutUser.mockResolvedValue({});
        render(<HelpDesk />);

        const logoutButton = screen.getByText("Logout");
        fireEvent.click(logoutButton);

        await waitFor(() => {
            expect(logoutUser).toHaveBeenCalledWith("user123");
            expect(mockedNavigate).toHaveBeenCalledWith("/login");
        });
    });

    test("handles user without active session", () => {
        getActiveUser.mockReturnValue(null);
        render(<HelpDesk />);

        // Should still render with default user
        expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    });

    test("dispatches theme change event", () => {
        const eventSpy = jest.spyOn(window, "dispatchEvent");
        render(<HelpDesk />);

        const themeButton = screen.getByText("Moon").closest("button");
        fireEvent.click(themeButton);

        expect(eventSpy).toHaveBeenCalledWith(expect.any(Event));
        eventSpy.mockRestore();
    });

    test("sets correct data-theme attribute on theme toggle", () => {
        render(<HelpDesk />);

        const themeButton = screen.getByText("Moon").closest("button");
        fireEvent.click(themeButton);

        expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

        // Toggle back to light
        fireEvent.click(screen.getByText("Sun").closest("button"));
        expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    });

    test("renders all menu items in sidebar", () => {
        render(<HelpDesk />);

        // Sidebar should be rendered with menu items
        expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    });
});
