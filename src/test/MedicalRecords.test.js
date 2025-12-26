import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import MedicalRecords from "../pages/homepage/HomeDashborad/MedicalRecords";
import { API, getActiveUser } from "../api/authservices/authservice";

// Mock API
jest.mock("../api/authservices/authservice", () => ({
    API: {
        get: jest.fn(),
        post: jest.fn(),
        delete: jest.fn(),
    },
    getActiveUser: jest.fn(),
}));

// Mock React Icons
jest.mock("react-icons/fa", () => ({
    FaPlus: () => <span>+</span>,
    FaCalendarAlt: () => <span>Calendar</span>,
    FaUpload: () => <span>Upload</span>,
    FaDownload: () => <span>Download</span>,
    FaTimes: () => <span>Close</span>,
}));

describe("MedicalRecords Component", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("handles no reports state", async () => {
        getActiveUser.mockReturnValue({ id: "p1" });
        API.get.mockResolvedValue({ data: [] });

        render(<MedicalRecords />);

        await waitFor(() => {
            expect(screen.getByText("No medical reports uploaded yet.")).toBeInTheDocument();
        });
    });

    test("validates upload without date", async () => {
        getActiveUser.mockReturnValue({ id: "p1" });
        API.get.mockResolvedValue({ data: [] });
        window.alert = jest.fn();

        render(<MedicalRecords />);

        const fileInput = document.querySelector('input[type="file"]');
        const file = new File(["dummy content"], "test.png", { type: "image/png" });

        fireEvent.change(fileInput, { target: { files: [file] } });

        expect(window.alert).toHaveBeenCalledWith("Please select a report date before uploading.");
        expect(API.post).not.toHaveBeenCalled();
    });

    test("opens report modal on click", async () => {
        getActiveUser.mockReturnValue({ id: "p1" });
        const mockReports = [
            {
                _id: "r1",
                name: "X-Ray.png",
                type: "image/png",
                url: "http://example.com/xray.png",
                date: "2023-10-27",
                createdAt: "2023-10-27T10:00:00Z",
                size: 2048,
            },
        ];
        API.get.mockResolvedValue({ data: mockReports });

        render(<MedicalRecords />);

        await waitFor(() => {
            expect(screen.getByText("X-Ray.png")).toBeInTheDocument();
        });

        const reportCard = screen.getAllByText("X-Ray.png")[0].closest('div');
        fireEvent.click(reportCard);

        await waitFor(() => {
            expect(screen.getByRole("img", { name: "X-Ray.png" })).toBeInTheDocument();
        });
    });
});
