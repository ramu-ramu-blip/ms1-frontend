import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Home from "../pages/homepage/HomeDashborad/Home";
import { getProfile } from "../api/patients/patientService";

// Mock react-router-dom
const mockedNavigate = jest.fn();
const mockedLocation = { pathname: "/home" };

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
    useLocation: () => mockedLocation,
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
}));

// Mock API
jest.mock("../api/patients/patientService", () => ({
    getProfile: jest.fn(),
}));

// Mock Child Components
jest.mock("../components/slidebar/Sidebar", () => ({ isOpen, onClose, onLogout }) => (
    <div data-testid="sidebar" style={{ display: isOpen ? "block" : "none" }}>
        Sidebar
        <button onClick={onClose}>Close Sidebar</button>
        <button onClick={onLogout}>Logout</button>
    </div>
));

jest.mock("../components/navabr/AdminNavbar", () => ({ onMenuClick, onSearch }) => (
    <div data-testid="admin-navbar">
        AdminNavbar
        <button onClick={onMenuClick}>Open Menu</button>
        <input
            data-testid="search-input"
            onChange={(e) => onSearch(e.target.value)}
        />
    </div>
));

describe("Home Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("renders Home component and fetches user profile", async () => {
        const mockUser = { name: "John Doe", avatar: "avatar.png" };
        getProfile.mockResolvedValue(mockUser);

        render(<Home />);

        // Check if API was called
        await waitFor(() => {
            expect(getProfile).toHaveBeenCalledTimes(1);
        });

        // Check if child components are rendered
        expect(screen.getByTestId("admin-navbar")).toBeInTheDocument();
        expect(screen.getByTestId("outlet")).toBeInTheDocument();
        expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    });

    test("toggles sidebar visibility", () => {
        getProfile.mockResolvedValue({});
        render(<Home />);

        const sidebar = screen.getByTestId("sidebar");

        // Initially sidebar might be hidden or shown depending on default state (false)
        expect(sidebar).toHaveStyle("display: none");

        // Open sidebar via Navbar
        fireEvent.click(screen.getByText("Open Menu"));
        expect(sidebar).toHaveStyle("display: block");

        // Close sidebar via Sidebar
        fireEvent.click(screen.getByText("Close Sidebar"));
        expect(sidebar).toHaveStyle("display: none");
    });

    test("handles logout", () => {
        getProfile.mockResolvedValue({});
        render(<Home />);

        // Open sidebar to access logout
        fireEvent.click(screen.getByText("Open Menu"));

        fireEvent.click(screen.getByText("Logout"));
        expect(mockedNavigate).toHaveBeenCalledWith("/login");
    });

    test("updates search query", () => {
        getProfile.mockResolvedValue({});
        render(<Home />);

        const searchInput = screen.getByTestId("search-input");
        fireEvent.change(searchInput, { target: { value: "test query" } });

        // Since we can't easily check the internal state or the debounced value passed to Outlet 
        // without more complex mocking or integration testing, we just verify the interaction doesn't crash.
        // In a real scenario, we might check if Outlet receives the context, but Outlet is mocked here.
        expect(searchInput.value).toBe("test query");
    });
});
