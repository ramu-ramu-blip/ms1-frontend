/**
 * DoctorMessages.test.js
 */

import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";

import DoctorMessages from "../pages/helpdesk/DoctorMessages";
import { API, getActiveUser } from "../api/authservices/authservice";

// --------- Mocks ---------

// socket.io-client mock
const mockOn = jest.fn();
const mockEmit = jest.fn();
const mockDisconnect = jest.fn();

jest.mock("socket.io-client", () => {
  const mockIo = jest.fn(() => ({
    on: mockOn,
    emit: mockEmit,
    disconnect: mockDisconnect,
  }));

  return {
    __esModule: true,
    default: mockIo,
  };
});

// API + getActiveUser mock
jest.mock("../api/authservices/authservice", () => ({
  API: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
  getActiveUser: jest.fn(),
}));

// --------- Sample Data ---------

const mockUser = { id: "helpdesk1" };

const mockHospitalProfile = {
  hospital: {
    _id: "hosp1",
  },
};

const mockHospital = {
  _id: "hosp1",
  name: "City Hospital",
};

const mockConversations = [
  {
    user: {
      _id: "doc1",
      name: "Dr. One",
    },
    lastMessage: {
      content: "Last message preview",
      createdAt: new Date("2025-01-01T09:00:00Z").toISOString(),
    },
  },
];

const mockMessagesForDoc1 = [
  {
    _id: "m1",
    sender: { _id: "doc1" },
    content: "Hello from doctor",
    createdAt: new Date("2025-01-01T09:05:00Z").toISOString(),
  },
  {
    _id: "m2",
    sender: { _id: "helpdesk1" },
    content: "Hello from helpdesk",
    createdAt: new Date("2025-01-01T09:06:00Z").toISOString(),
  },
];

// Helper to configure API.get
const setupAPIGetMock = ({
  conversations = mockConversations,
  messagesForDoc1 = mockMessagesForDoc1,
  withHospital = true,
} = {}) => {
  API.get.mockImplementation((url) => {
    if (url === "/helpdesk/profile/me") {
      return Promise.resolve({
        data: withHospital ? mockHospitalProfile : {},
      });
    }
    if (url.startsWith("/hospitals/")) {
      return Promise.resolve({ data: mockHospital });
    }
    if (url === "/messages/conversations") {
      return Promise.resolve({ data: conversations });
    }
    if (url === "/messages/conversation/doc1") {
      return Promise.resolve({ data: messagesForDoc1 });
    }
    return Promise.resolve({ data: {} });
  });
};

// --------- Global window.confirm mock for delete ---------

const originalConfirm = window.confirm;

beforeAll(() => {
  window.confirm = jest.fn(() => true);
});

afterAll(() => {
  window.confirm = originalConfirm;
});

// --------- Common beforeEach ---------

beforeEach(() => {
  jest.clearAllMocks();
  getActiveUser.mockReturnValue(mockUser);
});

// --------- Tests ---------

describe("DoctorMessages", () => {
  test("shows 'No conversations yet' when conversations list is empty", async () => {
    setupAPIGetMock({ conversations: [] });

    render(<DoctorMessages />);

    // Loading first
    expect(
      screen.getByText(/Loading.../i)
    ).toBeInTheDocument();

    // Then no conversations
    const noConvText = await screen.findByText(/No conversations yet/i);
    expect(noConvText).toBeInTheDocument();

    // Main placeholder in chat area
    expect(
      screen.getByText(/Select a doctor to start chatting/i)
    ).toBeInTheDocument();
  });

  test("renders conversations and allows selecting a doctor", async () => {
    setupAPIGetMock();

    render(<DoctorMessages />);

    // Conversation item shown (sidebar doctor name)
    const doctorItem = await screen.findByText("Dr. One");
    expect(doctorItem).toBeInTheDocument();

    // Click to open chat
    fireEvent.click(doctorItem);

    // Header with doctor name (h2 heading in chat area)
    const headerName = await screen.findByRole("heading", {
      level: 2,
      name: "Dr. One",
    });
    expect(headerName).toBeInTheDocument();

    // Messages loaded for doctor
    expect(
      await screen.findByText("Hello from doctor")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Hello from helpdesk")
    ).toBeInTheDocument();

    // Hospital name appears in header
    expect(
      screen.getByText("City Hospital")
    ).toBeInTheDocument();
  });

  test("sends a new message when Send button is clicked", async () => {
    setupAPIGetMock();

    const newMessageObj = {
      _id: "m3",
      sender: { _id: "helpdesk1" },
      content: "Test message to doctor",
      createdAt: new Date("2025-01-01T09:10:00Z").toISOString(),
    };

    API.post.mockResolvedValueOnce({ data: newMessageObj });

    render(<DoctorMessages />);

    // Select doctor
    const doctorItem = await screen.findByText("Dr. One");
    fireEvent.click(doctorItem);

    await screen.findByText("Hello from doctor");

    // Type and send a message
    const input = screen.getByPlaceholderText(/Type a message/i);
    fireEvent.change(input, { target: { value: "Test message to doctor" } });

    const sendBtn = screen.getByRole("button", { name: /Send/i });
    fireEvent.click(sendBtn);

    // Verify API call (core behavior)
    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith("/messages", {
        receiverId: "doc1",
        content: "Test message to doctor",
        hospitalId: "hosp1",
      });
    });

    // (Optional) you can also assert that input is cleared:
    // await waitFor(() => {
    //   expect(input).toHaveValue("");
    // });
  });

  test("does not send message if no text or no selected doctor/hospital", async () => {
    // No hospital
    setupAPIGetMock({ withHospital: false });

    render(<DoctorMessages />);

    // Conversations still fetched
    const doctorItem = await screen.findByText("Dr. One");
    fireEvent.click(doctorItem);

    await screen.findByText("Hello from doctor");

    // Try to send empty message
    const sendBtn = screen.getByRole("button", { name: /Send/i });
    fireEvent.click(sendBtn);

    expect(API.post).not.toHaveBeenCalled();
  });

  test("deletes a message sent by current user", async () => {
    setupAPIGetMock();

    API.delete.mockResolvedValueOnce({ data: {} });

    render(<DoctorMessages />);

    // Open conversation
    const doctorItem = await screen.findByText("Dr. One");
    fireEvent.click(doctorItem);

    // Wait for own message to appear
    const myMsg = await screen.findByText("Hello from helpdesk");
    expect(myMsg).toBeInTheDocument();

    // Delete button (title="Delete Message")
    const deleteBtn = screen.getByTitle("Delete Message");
    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(API.delete).toHaveBeenCalledWith("/messages/m2");
    });

    // After deletion, that message should no longer be present
    await waitFor(() => {
      expect(
        screen.queryByText("Hello from helpdesk")
      ).not.toBeInTheDocument();
    });
  });
});
