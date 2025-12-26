/**
 * ResetPassword.test.js
 * Comprehensive test suite for ResetPassword component
 *
 * Test Coverage:
 * - Rendering password inputs, buttons, and labels
 * - Password validation (empty, short, mismatch)
 * - User interactions (typing, visibility toggle)
 * - API call mocking (reset password)
 * - Token parameter extraction
 * - Loading states
 * - Success message and navigation
 * - Edge cases (invalid token, server errors)
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import ResetPassword from '../pages/Authentication/ResetPassword';
import { resetPassword } from '../api/authservices/authservice';

// Mock the authentication service
jest.mock('../api/authservices/authservice');

// Mock useNavigate and useParams
const mockNavigate = jest.fn();
const mockParams = { token: 'valid-reset-token' };

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => mockParams,
}));

// Helper function to render component with router
const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('ResetPassword Component', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  // ============================================================
  // RENDERING TESTS
  // ============================================================
  describe('Rendering Tests', () => {
    test('should render reset password form with all elements', () => {
      renderWithRouter(<ResetPassword />);

      // Check for main heading
      expect(screen.getByText('Set New Password')).toBeInTheDocument();

      // Check for input fields
      expect(
        screen.getByPlaceholderText('Enter new password')
      ).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText('Confirm password')
      ).toBeInTheDocument();

      // Check for labels
      expect(screen.getByText('New Password')).toBeInTheDocument();
      expect(screen.getByText('Confirm Password')).toBeInTheDocument();

      // Check for submit button
      expect(
        screen.getByRole('button', { name: /save new password/i })
      ).toBeInTheDocument();
    });

    test('should render password visibility toggle buttons', () => {
      renderWithRouter(<ResetPassword />);

      // The toggles are the span elements with these classes (see DOM snapshot)
      const toggleSpans = document.querySelectorAll(
        'span.absolute.right-3.cursor-pointer'
      );

      // Expect 2 toggle spans, one for each password field
      expect(toggleSpans.length).toBe(2);
    });

    test('should render navigation link to login page', () => {
      renderWithRouter(<ResetPassword />);

      expect(screen.getByText(/back to/i)).toBeInTheDocument();
      expect(screen.getByText('Login')).toBeInTheDocument();

      const loginLink = screen.getByRole('link', { name: /login/i });
      expect(loginLink).toHaveAttribute('href', '/login');
    });
  });

  // ============================================================
  // FORM VALIDATION TESTS
  // ============================================================
  describe('Form Validation Tests', () => {
    test('should show error when new password is empty', async () => {
      renderWithRouter(<ResetPassword />);

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText('Password must be at least 6 characters.')
        ).toBeInTheDocument();
      });
    });

    test('should show error when new password is too short', async () => {
      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      fireEvent.change(newPwdInput, { target: { value: '12345' } });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText('Password must be at least 6 characters.')
        ).toBeInTheDocument();
      });
    });

    test('should show error when passwords do not match', async () => {
      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, { target: { value: 'password123' } });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password456' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText('Passwords do not match.')
        ).toBeInTheDocument();
      });
    });

    test('should not show error when validation passes', async () => {
      resetPassword.mockResolvedValue({ message: 'Success' });

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, { target: { value: 'password123' } });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.queryByText('Password must be at least 6 characters.')
        ).not.toBeInTheDocument();
        expect(
          screen.queryByText('Passwords do not match.')
        ).not.toBeInTheDocument();
      });
    });
  });

  // ============================================================
  // USER INTERACTION TESTS
  // ============================================================
  describe('User Interaction Tests', () => {
    test('should update inputs when user types', () => {
      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, { target: { value: 'newpass' } });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'confirmpass' },
      });

      expect(newPwdInput.value).toBe('newpass');
      expect(confirmPwdInput.value).toBe('confirmpass');
    });

    test('should toggle new password visibility', () => {
      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');

      // Initially hidden
      expect(newPwdInput.type).toBe('password');

      // First toggle span (for new password)
      const toggleSpans = document.querySelectorAll(
        'span.absolute.right-3.cursor-pointer'
      );
      const newPwdToggle = toggleSpans[0];

      fireEvent.click(newPwdToggle);

      expect(newPwdInput.type).toBe('text');

      fireEvent.click(newPwdToggle);
      expect(newPwdInput.type).toBe('password');
    });

    test('should toggle confirm password visibility', () => {
      renderWithRouter(<ResetPassword />);

      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      // Initially hidden
      expect(confirmPwdInput.type).toBe('password');

      // Second toggle span (for confirm password)
      const toggleSpans = document.querySelectorAll(
        'span.absolute.right-3.cursor-pointer'
      );
      const confirmPwdToggle = toggleSpans[1];

      fireEvent.click(confirmPwdToggle);

      expect(confirmPwdInput.type).toBe('text');

      fireEvent.click(confirmPwdToggle);
      expect(confirmPwdInput.type).toBe('password');
    });
  });

  // ============================================================
  // API CALL MOCKING TESTS
  // ============================================================
  describe('API Call Tests', () => {
    test('should call resetPassword API with correct data', async () => {
      resetPassword.mockResolvedValue({ message: 'Success' });

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, {
        target: { value: 'password123' },
      });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(resetPassword).toHaveBeenCalledWith({
          token: 'valid-reset-token',
          newPwd: 'password123',
        });
      });
    });

    test('should show success message and redirect on success', async () => {
      jest.useFakeTimers();
      resetPassword.mockResolvedValue({ message: 'Success' });

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, {
        target: { value: 'password123' },
      });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(
            'Password reset successful. Redirecting to login...'
          )
        ).toBeInTheDocument();
      });

      // Fast-forward time for redirect
      jest.advanceTimersByTime(1500);

      expect(mockNavigate).toHaveBeenCalledWith('/login');
      jest.useRealTimers();
    });

    test('should handle API error response', async () => {
      resetPassword.mockRejectedValue({
        message: 'Invalid or expired token',
      });

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, {
        target: { value: 'password123' },
      });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText('Invalid or expired token')
        ).toBeInTheDocument();
      });
    });

    test('should handle generic server error', async () => {
      // Your component uses error.message if present, so "Network error" is shown
      resetPassword.mockRejectedValue(new Error('Network error'));

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, {
        target: { value: 'password123' },
      });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText('Network error')
        ).toBeInTheDocument();
      });
    });
  });

  // ============================================================
  // LOADING STATE TESTS
  // ============================================================
  describe('Loading State Tests', () => {
    test('should show loading text when submitting', async () => {
      resetPassword.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 200))
      );

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, {
        target: { value: 'password123' },
      });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      expect(screen.getByText('Saving...')).toBeInTheDocument();
    });

    test('should disable submit button during loading', async () => {
      resetPassword.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 200))
      );

      renderWithRouter(<ResetPassword />);

      const newPwdInput = screen.getByPlaceholderText('Enter new password');
      const confirmPwdInput =
        screen.getByPlaceholderText('Confirm password');

      fireEvent.change(newPwdInput, {
        target: { value: 'password123' },
      });
      fireEvent.change(confirmPwdInput, {
        target: { value: 'password123' },
      });

      const submitButton = screen.getByRole('button', {
        name: /save new password/i,
      });
      fireEvent.click(submitButton);

      expect(submitButton).toBeDisabled();
    });
  });
});
