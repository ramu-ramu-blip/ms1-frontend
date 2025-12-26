import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom";

import HelpDeskDashboard from "../pages/helpdesk/HelpDeskDashboard";
import { API, getActiveUser } from "../api/authservices/authservice";
import toast from "react-hot-toast";
import Chart from "react-apexcharts";
import DoctorScheduleCalendar from "../components/DoctorScheduleCalendar";

// ---------- Mocks ----------

jest.mock("react-apexcharts", () => {
  return jest.fn(() => <div data-testid="mock-chart" />);
});

jest.mock("../components/DoctorScheduleCalendar", () =>
  jest.fn(({ doctorId }) => (
    <div data-testid="doctor-calendar">Calendar for {doctorId}</div>
  ))
);

jest.mock("../api/authservices/authservice", () => {
  return {
    API: {
      get: jest.fn(),
      post: jest.fn(),
      delete: jest.fn(),
    },
    getActiveUser: jest.fn(),
  };
});

jest.mock("react-hot-toast", () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

// ---------- Sample Data ----------

const mockUser = {
  _id: "user1",
  name: "Help Desk User",
};

const mockHelpdeskProfile = {
  _id: "helpdesk1",
  name: "HD One",
  hospital: {
    _id: "hosp1",
  },
};

const mockHospital = {
  _id: "hosp1",
  name: "City Hospital",
  address: "123 Road, City",
  phone: "9999999999",
  email: "city@hospital.com",
  rating: 4.5,
  establishedYear: 1990,
};

const mockDoctors = [
  {
    _id: "doc1",
    user: {
      _id: "docUser1",
      name: "Dr. Strange",
    },
    specialties: ["Cardiology"],
    hospitals: [
      {
        hospital: "hosp1", // belongs to this hospital
      },
    ],
  },
  {
    _id: "doc2",
    user: {
      _id: "docUser2",
      name: "Dr. House",
    },
    specialties: ["Neurology"],
    hospitals: [
      {
        hospital: "otherHosp",
      },
    ],
  },
];

const todayDate = new Date().toISOString().split("T")[0];

const mockWeeklyStatsResponse = {
  period: "week",
  dailyStats: [
    { date: todayDate, count: 5 },
    { date: "2025-01-01", count: 2 },
  ],
  topDoctors: [
    { name: "Dr. Strange", count: 10 },
    { name: "Dr. Who", count: 7 },
  ],
};

const mockNotes = [
  {
    _id: "note1",
    text: "Existing note",
    timestamp: new Date().toISOString(),
  },
];

// ---------- Helper to mock API.get ----------

const setupAPIGetMock = () => {
  API.get.mockImplementation((url) => {
    if (url === "/helpdesk/profile/me") {
      return Promise.resolve({ data: mockHelpdeskProfile });
    }
    if (url === "/hospitals/hosp1") {
      return Promise.resolve({ data: mockHospital });
    }
    if (url === "/doctors") {
      return Promise.resolve({ data: mockDoctors });
    }
    if (url.startsWith("/bookings/hospital-stats")) {
      return Promise.resolve({ data: mockWeeklyStatsResponse });
    }
    if (url.startsWith("/notes/")) {
      return Promise.resolve({ data: mockNotes });
    }
    return Promise.resolve({ data: {} });
  });
};

// ---------- Common Setup ----------

beforeEach(() => {
  jest.clearAllMocks();
  setupAPIGetMock();
  getActiveUser.mockReturnValue(mockUser);
});

// ---------- Tests ----------

describe("HelpDeskDashboard", () => {
  test("renders dashboard title and emergency button after hospital loads", async () => {
    render(<HelpDeskDashboard />);

    // Dashboard title
    expect(
      screen.getByText(/Help Desk Dashboard/i)
    ).toBeInTheDocument();

    // Wait for hospital data to load and emergency button to appear
    const emergencyButton = await screen.findByRole("button", {
      name: /EMERGENCY ALERT/i,
    });
    expect(emergencyButton).toBeInTheDocument();
  });

  test("displays hospital details (address, contact, rating, established)", async () => {
    render(<HelpDeskDashboard />);

    // Hospital name appears inside "Welcome, ... - City Hospital"
    const welcomeHeading = await screen.findByText(
      (content) => content.includes(mockHospital.name),
      { exact: false }
    );
    expect(welcomeHeading).toBeInTheDocument();

    expect(screen.getByText(/Address/i)).toBeInTheDocument();
    expect(screen.getByText(mockHospital.address)).toBeInTheDocument();

    expect(screen.getByText(/Contact/i)).toBeInTheDocument();
    expect(screen.getByText(mockHospital.phone)).toBeInTheDocument();
    expect(screen.getByText(mockHospital.email)).toBeInTheDocument();

    expect(screen.getByText(/Rating/i)).toBeInTheDocument();
    expect(
      screen.getByText(`${mockHospital.rating} / 5.0`)
    ).toBeInTheDocument();

    expect(screen.getByText(/Established/i)).toBeInTheDocument();
    expect(
      screen.getByText(String(mockHospital.establishedYear))
    ).toBeInTheDocument();
  });

  test("filters doctors by hospital and displays only matching doctors", async () => {
    render(<HelpDeskDashboard />);

    // Header present
    const doctorsHeader = await screen.findByText(/Doctor Schedules/i);
    expect(doctorsHeader).toBeInTheDocument();

    // Dr. Strange is shown (belongs to hosp1)
    const doctor = await screen.findByText("Dr. Strange");
    expect(doctor).toBeInTheDocument();

    // Dr. House is not shown (different hospital)
    expect(screen.queryByText("Dr. House")).not.toBeInTheDocument();
  });

  test("clicking a doctor shows that doctor's schedule and back button", async () => {
    render(<HelpDeskDashboard />);

    const doctorCard = await screen.findByText("Dr. Strange");
    fireEvent.click(doctorCard);

    // Now we should see the DoctorScheduleCalendar for docUser1
    const calendar = await screen.findByTestId("doctor-calendar");
    expect(calendar).toHaveTextContent("Calendar for docUser1");

    // Back to list button
    const backButton = screen.getByRole("button", { name: /Back to list/i });
    expect(backButton).toBeInTheDocument();

    fireEvent.click(backButton);

    // After going back, we should see the instruction text again
    expect(
      screen.getByText(/Select a doctor to view their weekly schedule/i)
    ).toBeInTheDocument();
  });

  test("shows patient volume card with today's count from weekly stats", async () => {
    render(<HelpDeskDashboard />);

    // Wait until the card title appears
    const cardTitle = await screen.findByText(/Patient Volume/i);
    expect(cardTitle).toBeInTheDocument();

    // Wait until 5 is shown as todayCount (from mockWeeklyStatsResponse)
    await waitFor(() => {
      expect(screen.getByText("5")).toBeInTheDocument();
    });

    // (Optional) We already know the label "Volume" is there from the component,
    // so we don't strictly need to assert it. The key behavior is todayCount = 5.
  });

  test("changing stats date triggers another stats fetch with correct query param", async () => {
    render(<HelpDeskDashboard />);

    const dateInput = await screen.findByDisplayValue(todayDate);

    const newDate = "2025-01-02";
    fireEvent.change(dateInput, { target: { value: newDate } });

    await waitFor(() => {
      expect(API.get).toHaveBeenCalledWith(
        expect.stringContaining(`date=${newDate}`)
      );
    });
  });

  test("shows weekly trend and top doctors charts (mocked Chart component)", async () => {
    render(<HelpDeskDashboard />);

    // Wait until charts are rendered
    await waitFor(() => {
      // We know multiple Chart instances will render
      expect(screen.getAllByTestId("mock-chart").length).toBeGreaterThanOrEqual(3);
    });

    // Check that "Weekly Trend (7 Days)" section is visible
    expect(
      screen.getByText(/Weekly Trend \(7 Days\)/i)
    ).toBeInTheDocument();

    // Check that "Top Doctors (Weekly)" section is visible
    expect(
      screen.getByText(/Top Doctors \(Weekly\)/i)
    ).toBeInTheDocument();
  });

  test("emergency alert modal opens and sends alert successfully", async () => {
    API.post.mockResolvedValueOnce({ data: { ok: true } });

    render(<HelpDeskDashboard />);

    const emergencyButton = await screen.findByRole("button", {
      name: /EMERGENCY ALERT/i,
    });
    fireEvent.click(emergencyButton);

    // Modal should appear
    const modalTitle = await screen.findByText(/Broadcast Emergency/i);
    expect(modalTitle).toBeInTheDocument();

    // Click "Send Alert"
    const sendButton = screen.getByRole("button", { name: /Send Alert/i });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith("/notifications/emergency", {
        hospitalId: mockHospital._id,
        message: "Emergency case reported. Please prioritize.",
      });
      expect(toast.success).toHaveBeenCalledWith(
        "Emergency alert sent to all doctors!"
      );
    });

    // Modal should close
    await waitFor(() => {
      expect(
        screen.queryByText(/Broadcast Emergency/i)
      ).not.toBeInTheDocument();
    });
  });

  test("emergency modal cancel button closes the modal without sending", async () => {
    render(<HelpDeskDashboard />);

    const emergencyButton = await screen.findByRole("button", {
      name: /EMERGENCY ALERT/i,
    });
    fireEvent.click(emergencyButton);

    const cancelButton = await screen.findByRole("button", {
      name: /Cancel/i,
    });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(
        screen.queryByText(/Broadcast Emergency/i)
      ).not.toBeInTheDocument();
    });

    expect(API.post).not.toHaveBeenCalledWith(
      "/notifications/emergency",
      expect.anything()
    );
  });

  test("notes section loads existing notes", async () => {
    render(<HelpDeskDashboard />);

    // Wait for "My Notes" header (it's inside NotesSection)
    const notesHeader = await screen.findByText(/My Notes/i);
    expect(notesHeader).toBeInTheDocument();

    // Existing note text should appear
    const noteText = await screen.findByText(/Existing note/i);
    expect(noteText).toBeInTheDocument();
  });

  test("user can add a new note", async () => {
    API.post.mockResolvedValueOnce({ data: { _id: "newNote" } });

    render(<HelpDeskDashboard />);

    const textarea = await screen.findByPlaceholderText(/Type a quick note/i);
    fireEvent.change(textarea, { target: { value: "New test note" } });

    const saveButton = screen.getByRole("button", {
      name: /Save Note/i,
    });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith("/notes", {
        doctorId: mockUser._id,
        text: "New test note",
      });
      expect(toast.success).toHaveBeenCalledWith("Note added");
    });
  });

  test("user can delete a single note", async () => {
    // For this test, let API.delete resolve successfully
    API.delete.mockResolvedValueOnce({ data: { success: true } });

    render(<HelpDeskDashboard />);

    const noteText = await screen.findByText(/Existing note/i);
    // Go up to the note card and find the delete button inside
    const noteCard = noteText.closest("div");
    const deleteButton = within(noteCard).getByRole("button");

    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(API.delete).toHaveBeenCalledWith("/notes/note1");
      expect(toast.success).toHaveBeenCalledWith("Note deleted");
    });
  });

  test("user can clear all notes when confirming", async () => {
    // Two notes to clear
    const twoNotes = [
      { _id: "note1", text: "Note 1", timestamp: new Date().toISOString() },
      { _id: "note2", text: "Note 2", timestamp: new Date().toISOString() },
    ];

    API.get.mockImplementation((url) => {
      if (url.startsWith("/notes/")) {
        return Promise.resolve({ data: twoNotes });
      }
      if (url === "/helpdesk/profile/me") {
        return Promise.resolve({ data: mockHelpdeskProfile });
      }
      if (url === "/hospitals/hosp1") {
        return Promise.resolve({ data: mockHospital });
      }
      if (url === "/doctors") {
        return Promise.resolve({ data: mockDoctors });
      }
      if (url.startsWith("/bookings/hospital-stats")) {
        return Promise.resolve({ data: mockWeeklyStatsResponse });
      }
      return Promise.resolve({ data: {} });
    });

    // Confirm = true
    const confirmSpy = jest
      .spyOn(window, "confirm")
      .mockImplementation(() => true);

    API.delete.mockResolvedValue({ data: { success: true } });

    render(<HelpDeskDashboard />);

    const clearAllButton = await screen.findByRole("button", {
      name: /Clear All Notes/i,
    });
    fireEvent.click(clearAllButton);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalled();
      // Expect delete called for each note
      expect(API.delete).toHaveBeenCalledTimes(2);
      expect(API.delete).toHaveBeenCalledWith("/notes/note1");
      expect(API.delete).toHaveBeenCalledWith("/notes/note2");
      expect(toast.success).toHaveBeenCalledWith("All notes cleared");
    });

    confirmSpy.mockRestore();
  });
});
