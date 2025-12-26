import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Messages from "../pages/homepage/HomeDashborad/Messages";
import { API, getActiveUser } from "../api/authservices/authservice";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
}));

// Mock API
jest.mock("../api/authservices/authservice", () => ({
    API: {
        post: jest.fn(),
    },
    getActiveUser: jest.fn(),
}));

// Mock React Icons
jest.mock("react-icons/fa", () => ({
    FaMapMarkerAlt: () => <span>Map</span>,
    FaExclamationTriangle: () => <span>Warning</span>,
    FaTrash: () => <span>Trash</span>,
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

describe("Messages (AI Symptom Checker) Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorageMock.clear();
        getActiveUser.mockReturnValue({ id: "p1" });
    });

    test("renders AI Symptom Checker", () => {
        render(<Messages />);

        expect(screen.getByText("AI Symptom Checker")).toBeInTheDocument();
        expect(screen.getByText(/Select symptoms and get recommendations/i)).toBeInTheDocument();
    });

    test("validates form before running check", async () => {
        render(<Messages />);

        const runCheckButton = screen.getByText("Run Check");
        fireEvent.click(runCheckButton);

        await waitFor(() => {
            expect(screen.getByText("Please enter a valid age.")).toBeInTheDocument();
        });

        expect(API.post).not.toHaveBeenCalled();
    });

    test("handles symptom selection", () => {
        render(<Messages />);

        const feverCheckbox = screen.getByLabelText(/fever/i);
        fireEvent.click(feverCheckbox);

        expect(feverCheckbox).toBeChecked();
    });

    test("submits symptom check successfully", async () => {
        const mockResponse = {
            data: {
                urgency: "Moderate",
                doctors: [
                    {
                        _id: "d1",
                        name: "Dr. Smith",
                        specialties: ["General Medicine"],
                        hospitals: [{ name: "City Hospital" }],
                    },
                ],
            },
        };
        API.post.mockResolvedValue(mockResponse);

        render(<Messages />);

        // Fill form
        const ageInput = screen.getByPlaceholderText("e.g. 25");
        fireEvent.change(ageInput, { target: { value: "25" } });

        const genderSelect = screen.getByDisplayValue("Select Gender");
        fireEvent.change(genderSelect, { target: { value: "Male" } });

        const feverCheckbox = screen.getByLabelText(/fever/i);
        fireEvent.click(feverCheckbox);

        const runCheckButton = screen.getByText("Run Check");
        fireEvent.click(runCheckButton);

        await waitFor(() => {
            expect(API.post).toHaveBeenCalledWith("/ai/check-symptoms", expect.objectContaining({
                symptoms: ["fever"],
                gender: "Male",
            }));
        });

        await waitFor(() => {
            expect(screen.getByText("Urgency Result")).toBeInTheDocument();
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
        });
    });

    test("clears form data", () => {
        render(<Messages />);

        const ageInput = screen.getByPlaceholderText("e.g. 25");
        fireEvent.change(ageInput, { target: { value: "25" } });

        const clearButton = screen.getByText("Clear");
        fireEvent.click(clearButton);

        expect(ageInput.value).toBe("");
    });

    test("navigates to appointments when booking", async () => {
        const mockResponse = {
            data: {
                urgency: "Moderate",
                doctors: [
                    {
                        _id: "d1",
                        name: "Dr. Smith",
                        specialties: ["General Medicine"],
                        hospitals: [{ name: "City Hospital" }],
                    },
                ],
            },
        };
        API.post.mockResolvedValue(mockResponse);

        render(<Messages />);

        // Fill and submit form
        const ageInput = screen.getByPlaceholderText("e.g. 25");
        fireEvent.change(ageInput, { target: { value: "25" } });

        const genderSelect = screen.getByDisplayValue("Select Gender");
        fireEvent.change(genderSelect, { target: { value: "Male" } });

        const feverCheckbox = screen.getByLabelText(/fever/i);
        fireEvent.click(feverCheckbox);

        const runCheckButton = screen.getByText("Run Check");
        fireEvent.click(runCheckButton);

        await waitFor(() => {
            expect(screen.getByText("Book Appointment")).toBeInTheDocument();
        });

        const bookButton = screen.getByText("Book Appointment");
        fireEvent.click(bookButton);

        expect(mockedNavigate).toHaveBeenCalledWith("/home/appointments", expect.objectContaining({
            state: expect.objectContaining({
                doctor: expect.any(Object),
                urgency: "Moderate",
            }),
        }));
    });
});
