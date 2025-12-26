import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import DoctorPortal from "../pages/homepage/DoctorDashBoard/DoctorPortal";
import { getMyProfile } from "../api/doctors/doctorService";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
    NavLink: ({ children, ...props }) => <a {...props}>{children}</a>,
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
}));

// Mock API
jest.mock("../api/doctors/doctorService", () => ({
    getMyProfile: jest.fn(),
}));

// Mock Sidebar component
jest.mock("../components/slidebar/Sidebar", () => ({ isOpen, onClose }) => (
    <div data-testid="sidebar" style={{ display: isOpen ? "block" : "none" }}>
        Sidebar
        <button onClick={onClose}>Close Sidebar</button>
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
    Search: () => <span>Search</span>,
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

describe("DoctorPortal Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorageMock.clear();
    });

    test("renders DoctorPortal and fetches doctor profile", async () => {
        const mockProfile = {
            user: {
                name: "Dr. Smith",
                avatar: "avatar.png",
            },
            profilePic: "profile.png",
        };
        getMyProfile.mockResolvedValue(mockProfile);

        render(<DoctorPortal />);

        await waitFor(() => {
            expect(getMyProfile).toHaveBeenCalledTimes(1);
        });

        expect(screen.getByTestId("sidebar")).toBeInTheDocument();
        expect(screen.getByTestId("outlet")).toBeInTheDocument();
        expect(screen.getByTestId("notification-bell")).toBeInTheDocument();
    });

    test("toggles sidebar visibility", async () => {
        getMyProfile.mockResolvedValue({ user: { name: "Dr. Smith" } });
        render(<DoctorPortal />);

        const sidebar = screen.getByTestId("sidebar");
        expect(sidebar).toHaveStyle("display: none");

        // Open sidebar via menu button
        const menuButtons = screen.getAllByText("Menu");
        fireEvent.click(menuButtons[0]);

        await waitFor(() => {
            expect(sidebar).toHaveStyle("display: block");
        });

        // Close sidebar
        fireEvent.click(screen.getByText("Close Sidebar"));
        expect(sidebar).toHaveStyle("display: none");
    });

    test("toggles theme", async () => {
        getMyProfile.mockResolvedValue({ user: { name: "Dr. Smith" } });
        render(<DoctorPortal />);

        // Initially light theme (Moon icon should be visible)
        expect(screen.getByText("Moon")).toBeInTheDocument();

        // Click theme toggle
        const themeButton = screen.getByText("Moon").closest("button");
        fireEvent.click(themeButton);

        await waitFor(() => {
            expect(screen.getByText("Sun")).toBeInTheDocument();
            expect(localStorage.getItem("theme")).toBe("dark");
        });
    });

    test("navigates to doctor profile", async () => {
        getMyProfile.mockResolvedValue({ user: { name: "Dr. Smith" } });
        render(<DoctorPortal />);

        await waitFor(() => {
            const profileSection = screen.getByText("User").closest("div");
            fireEvent.click(profileSection);
        });

        expect(mockedNavigate).toHaveBeenCalledWith("/doctor/profile");
    });

    test("handles profile fetch error gracefully", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => { });
        getMyProfile.mockRejectedValue(new Error("API Error"));

        render(<DoctorPortal />);

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalled();
        });

        // Should still render with default values
        expect(screen.getByTestId("sidebar")).toBeInTheDocument();

        consoleSpy.mockRestore();
    });

    test("persists theme preference", async () => {
        localStorage.setItem("theme", "dark");
        getMyProfile.mockResolvedValue({ user: { name: "Dr. Smith" } });

        render(<DoctorPortal />);

        // Should start with dark theme (Sun icon visible)
        await waitFor(() => {
            expect(screen.getByText("Sun")).toBeInTheDocument();
        });
    });
});
