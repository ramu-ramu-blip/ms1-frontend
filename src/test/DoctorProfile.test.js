import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import DoctorProfile from "../pages/homepage/DoctorDashBoard/DoctorProfile";
import { getMyProfile } from "../api/doctors/doctorService";

// Mock react-router-dom
const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockedNavigate,
}));

// Mock API
jest.mock("../api/doctors/doctorService", () => ({
    getMyProfile: jest.fn(),
}));

describe("DoctorProfile Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("renders doctor profile and fetches data", async () => {
        const mockProfile = {
            user: {
                name: "Dr. Smith",
                email: "dr.smith@example.com",
                mobile: "1234567890",
            },
            specialties: ["Cardiology"],
            qualifications: ["MBBS", "MD"],
            experience: "10 years",
        };
        getMyProfile.mockResolvedValue(mockProfile);

        render(<DoctorProfile />);

        await waitFor(() => {
            expect(getMyProfile).toHaveBeenCalled();
        });

        await waitFor(() => {
            expect(screen.getByText("Dr. Smith")).toBeInTheDocument();
        });
    });

    test("displays loading state", () => {
        getMyProfile.mockImplementation(() => new Promise(() => { }));
        render(<DoctorProfile />);

        const spinner = document.querySelector(".animate-spin");
        expect(spinner).toBeInTheDocument();
    });
});
