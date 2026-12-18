import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthContext } from '../context/authContextValue';
import ProtectedRoute from '../components/ProtectedRoute';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ApplicationsPage from '../pages/ApplicationsPage';
import AddApplicationPage from '../pages/AddApplicationPage';
import EditApplicationPage from '../pages/EditApplicationPage';
import { applicationService } from '../services/applicationService';

const renderWithProviders = (
  ui,
  { route = '/', authOverrides = {} } = {}
) => {
  const defaultAuth = {
    user: { id: 'u1', name: 'Abhiram', email: 'abhiram@example.com' },
    token: 'fake-jwt-token',
    loading: false,
    isAuthenticated: true,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    updateProfile: vi.fn(),
    ...authOverrides,
  };

  return {
    auth: defaultAuth,
    ...render(
      <ToastProvider>
        <AuthContext.Provider value={defaultAuth}>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>
    ),
  };
};

describe('ApplyTrack Frontend Workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('validates registration form fields before submitting', async () => {
    const user = userEvent.setup();
    const { auth } = renderWithProviders(<RegisterPage />, {
      route: '/register',
      authOverrides: { isAuthenticated: false, user: null, token: null },
    });

    await user.type(screen.getByLabelText(/Full Name/i), 'A');
    await user.type(screen.getByLabelText(/Email Address/i), 'invalid-email');
    await user.type(screen.getByLabelText(/^Password/i), '123');
    await user.type(screen.getByLabelText(/Confirm Password/i), '456');
    await user.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('validates login form and submits valid credentials', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({ name: 'Abhiram' });
    renderWithProviders(<LoginPage />, {
      route: '/login',
      authOverrides: { isAuthenticated: false, user: null, token: null, login: loginMock },
    });

    await user.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByText('Email address is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Email Address/i), 'abhiram@example.com');
    await user.type(screen.getByLabelText(/^Password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'abhiram@example.com',
        password: 'Password123',
      });
    });
  });

  it('redirects unauthenticated users from protected routes to /login', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Protected Dashboard</div>} />
        </Route>
      </Routes>,
      {
        route: '/dashboard',
        authOverrides: { isAuthenticated: false, user: null, token: null },
      }
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Protected Dashboard')).not.toBeInTheDocument();
  });

  it('renders live Dashboard statistics and recent applications from API', async () => {
    vi.spyOn(applicationService, 'getStats').mockResolvedValue({
      total: 4,
      applied: 2,
      underReview: 0,
      interviewsScheduled: 1,
      selected: 1,
      rejected: 0,
      withdrawn: 0,
      byStatus: {
        Applied: 2,
        'Under Review': 0,
        'Interview Scheduled': 1,
        Selected: 1,
        Rejected: 0,
        Withdrawn: 0,
      },
      recentApplications: [
        {
          _id: 'app-1',
          companyName: 'Frigga Cloud',
          jobRole: 'MERN Intern',
          jobType: 'Internship',
          applicationDate: '2026-12-16T00:00:00.000Z',
          status: 'Interview Scheduled',
        },
      ],
    });

    renderWithProviders(<DashboardPage />, { route: '/dashboard' });

    expect(await screen.findByText('Frigga Cloud')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Status Distribution')).toBeInTheDocument();
  });

  it('validates Add Application form and submits valid payload', async () => {
    const user = userEvent.setup();
    const createSpy = vi.spyOn(applicationService, 'create').mockResolvedValue({
      _id: 'new-1',
      companyName: 'Frigga Cloud',
    });

    renderWithProviders(
      <Routes>
        <Route path="/applications/new" element={<AddApplicationPage />} />
        <Route path="/applications" element={<div>Applications List</div>} />
      </Routes>,
      { route: '/applications/new' }
    );

    await user.type(screen.getByLabelText(/Job Posting URL/i), 'invalid-url');
    await user.click(screen.getByRole('button', { name: /Add Application/i }));

    expect(screen.getByText('Company name is required')).toBeInTheDocument();
    expect(screen.getByText('Job role is required')).toBeInTheDocument();
    expect(
      screen.getByText('Please enter a valid URL (e.g., https://company.com/job)')
    ).toBeInTheDocument();
    expect(createSpy).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Company Name/i), 'Frigga Cloud');
    await user.type(screen.getByLabelText(/Job Role/i), 'MERN Stack Intern');
    await user.clear(screen.getByLabelText(/Job Posting URL/i));
    await user.type(screen.getByLabelText(/Job Posting URL/i), 'https://frigga.cloud/jobs');
    await user.click(screen.getByRole('button', { name: /Add Application/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: 'Frigga Cloud',
          jobRole: 'MERN Stack Intern',
          jobUrl: 'https://frigga.cloud/jobs',
        })
      );
    });
  });

  it('pre-fills Edit Application form and saves updates', async () => {
    const user = userEvent.setup();
    vi.spyOn(applicationService, 'getById').mockResolvedValue({
      _id: 'app-123',
      companyName: 'Frigga Cloud',
      jobRole: 'MERN Intern',
      jobType: 'Internship',
      location: 'Remote',
      applicationDate: '2026-12-10T00:00:00.000Z',
      status: 'Applied',
      jobUrl: '',
      interviewDate: null,
      followUpDate: null,
      jobDescription: '',
      notes: '',
    });
    const updateSpy = vi.spyOn(applicationService, 'update').mockResolvedValue({
      _id: 'app-123',
      status: 'Selected',
    });

    renderWithProviders(
      <Routes>
        <Route path="/applications/:id/edit" element={<EditApplicationPage />} />
        <Route path="/applications/:id" element={<div>Details Screen</div>} />
      </Routes>,
      { route: '/applications/app-123/edit' }
    );

    expect(await screen.findByDisplayValue('Frigga Cloud')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Application Status/i), 'Selected');
    await user.click(screen.getByRole('button', { name: /Update Application/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        'app-123',
        expect.objectContaining({
          companyName: 'Frigga Cloud',
          status: 'Selected',
        })
      );
    });
  });

  it('supports search, filtering, and delete confirmation dialog on ApplicationsPage', async () => {
    const user = userEvent.setup();
    const getAllSpy = vi.spyOn(applicationService, 'getAll').mockResolvedValue({
      applications: [
        {
          _id: 'app-1',
          companyName: 'Frigga Cloud',
          jobRole: 'MERN Stack Intern',
          jobType: 'Internship',
          location: 'Remote',
          applicationDate: '2026-12-16T00:00:00.000Z',
          status: 'Applied',
        },
      ],
      pagination: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    const removeSpy = vi.spyOn(applicationService, 'remove').mockResolvedValue({ success: true });

    renderWithProviders(<ApplicationsPage />, { route: '/applications' });

    expect((await screen.findAllByText('Frigga Cloud')).length).toBeGreaterThanOrEqual(1);

    // Filter by status
    await user.selectOptions(screen.getByLabelText(/Filter by status/i), 'Interview Scheduled');
    await waitFor(() => {
      expect(getAllSpy).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'Interview Scheduled' })
      );
    });

    // Search input (debounced)
    await user.type(screen.getByLabelText(/Search by company name or job role/i), 'Frigga');
    await waitFor(
      () => {
        expect(getAllSpy).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'Frigga' })
        );
      },
      { timeout: 1500 }
    );

    // Open Delete Confirmation Dialog and confirm
    const deleteButtons = screen.getAllByRole('button', { name: /Delete/i });
    await user.click(deleteButtons[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/Are you sure you want to delete your MERN Stack Intern application/i)
    ).toBeInTheDocument();

    const dialogConfirmBtn = screen
      .getByRole('dialog')
      .querySelector('button.btn-danger');
    await user.click(dialogConfirmBtn);

    await waitFor(() => {
      expect(removeSpy).toHaveBeenCalledWith('app-1');
    });
  });
});
