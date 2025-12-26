================================================================================
                        MSCURECHAIN FRONTEND PROJECT
                        ROUTES & PACKAGES DOCUMENTATION
================================================================================

TABLE OF CONTENTS
-----------------
1. Project Overview
2. Folder Structure
3. Route Summary Table
4. Detailed Route Descriptions
5. Navigation & Flows (Auth / Role-Based)
6. Packages Overview


================================================================================
1. PROJECT OVERVIEW
================================================================================

Project Name: MSCureChain Frontend
Version: 0.0.0
Type: Healthcare Management System
Tech Stack: React + Vite + TailwindCSS + React Router v7

Description:
A comprehensive healthcare management platform with role-based access control
supporting multiple user types: Patients, Doctors, Admins, and Help Desk staff.
The system provides appointment management, prescription handling, medical
records, real-time messaging, and administrative controls.




================================================================================
2. FOLDER STRUCTURE
================================================================================

MSCureChain_Frontend/
│
├── 📁 public/                          # Static assets
│   └── avatar.png                      # Default avatar image
│
├── 📁 src/                             # Source code
│   │
│   ├── 📄 main.jsx                     # Application entry point
│   ├── 📄 App.jsx                      # Root component
│   ├── 📄 jsconfig.json                # JavaScript configuration
│   ├── 📄 tailwind.config.js           # Tailwind CSS configuration
│   │
│   ├── 📁 api/                         # API service layer
│   │   ├── 📁 admin/                   # Admin API services
│   │   │   └── adminServices.js        # Admin CRUD operations
│   │   ├── 📁 auth/                    # Authentication services
│   │   │   └── authService.js          # Login, register, logout
│   │   ├── 📁 authservices/            # Additional auth utilities
│   │   │   └── authservice.js          # Token management
│   │   ├── 📁 doctors/                 # Doctor API services
│   │   │   └── doctorServices.js       # Doctor-specific operations
│   │   ├── 📁 helpdesk/                # Help desk API services
│   │   │   └── helpdeskServices.js     # Help desk operations
│   │   ├── 📁 hospitals/               # Hospital API services
│   │   │   └── hospitalServices.js     # Hospital CRUD
│   │   └── 📁 patients/                # Patient API services
│   │       └── patientServices.js      # Patient operations
│   │
│   ├── 📁 assets/                      # Images, fonts, static files
│   │
│   ├── 📁 components/                  # Reusable UI components
│   │   ├── 📄 DoctorScheduleCalendar.jsx  # Doctor schedule component
│   │   ├── 📄 NotificationBell.jsx     # Notification icon
│   │   ├── 📄 NotificationPanel.jsx    # Notification dropdown
│   │   ├── 📁 cards/                   # Card components
│   │   │   └── StatCard.jsx            # Statistics card
│   │   ├── 📁 footer/                  # Footer components
│   │   │   └── Footer.jsx              # App footer
│   │   ├── 📁 modals/                  # Modal components
│   │   │   └── Modal.jsx               # Generic modal
│   │   ├── 📁 navabr/                  # Navbar components
│   │   │   ├── AdminNavbar.jsx         # Admin navigation bar
│   │   │   └── Navbar.jsx              # Patient navigation bar
│   │   └── 📁 slidebar/                # Sidebar components
│   │       └── Sidebar.jsx             # Admin/Doctor sidebar
│   │
│   ├── 📁 context/                     # React Context providers
│   │   └── AuthContext.jsx             # Authentication context
│   │
│   ├── 📁 hooks/                       # Custom React hooks
│   │   ├── useDebounce.js              # Debounce hook
│   │   └── useSocket.js                # Socket.io hook
│   │
│   ├── 📁 pages/                       # Page components (organized by role)
│   │   │
│   │   ├── 📁 Authentication/          # Auth pages
│   │   │   ├── LoginPage.jsx           # Login page
│   │   │   ├── RegisterPgae.jsx        # Registration page
│   │   │   ├── ForgotPassword.jsx      # Password recovery
│   │   │   └── ResetPassword.jsx       # Password reset
│   │   │
│   │   ├── 📁 admin/                   # Admin pages (15 files)
│   │   │   ├── AdminDashboard.jsx      # Admin dashboard home
│   │   │   ├── AdminLayout.jsx         # Admin layout wrapper
│   │   │   ├── AdminProfile.jsx        # Admin profile view
│   │   │   ├── UpdateAdminProfile.jsx  # Edit admin profile
│   │   │   ├── UsersList.jsx           # User management
│   │   │   ├── HospitalsList.jsx       # Hospital directory
│   │   │   ├── HospitalDetails.jsx     # Hospital details page
│   │   │   ├── CreateAdmin.jsx         # Create admin form
│   │   │   ├── CreateDoctor.jsx        # Create doctor form
│   │   │   ├── CreateHelpDesk.jsx      # Create help desk form
│   │   │   ├── CreateHospital.jsx      # Create hospital form
│   │   │   ├── AssignDoctor.jsx        # Assign doctor to hospital
│   │   │   ├── AssignHelpDesk.jsx      # Assign help desk to hospital
│   │   │   ├── Broadcast.jsx           # Broadcast messages
│   │   │   └── AuditLogs.jsx           # System audit logs
│   │   │
│   │   ├── 📁 common/                  # Shared pages
│   │   │   └── Settings.jsx            # Settings page (all roles)
│   │   │
│   │   ├── 📁 helpdesk/                # Help desk pages (7 files)
│   │   │   ├── HelpDesk.jsx            # Help desk layout
│   │   │   ├── HelpDeskDashboard.jsx   # Help desk dashboard
│   │   │   ├── HelpDeskAppointments.jsx # Appointment management
│   │   │   ├── HelpDeskProfile.jsx     # Help desk profile
│   │   │   ├── UpdateHelpDeskProfile.jsx # Edit profile
│   │   │   ├── DoctorMessages.jsx      # Doctor communication
│   │   │   └── HelpDeskLeaves.jsx      # Leave management
│   │   │
│   │   └── 📁 homepage/                # Patient & Doctor pages (23 files)
│   │       ├── LandingPage.jsx         # Public landing page
│   │       │
│   │       ├── 📁 HomeDashborad/       # Patient dashboard pages
│   │       │   ├── Home.jsx            # Patient layout
│   │       │   ├── DashboardHome.jsx   # Patient dashboard home
│   │       │   ├── Appointments.jsx    # Patient appointments
│   │       │   ├── MedicalRecords.jsx  # Medical records
│   │       │   ├── Messages.jsx        # AI symptom checker
│   │       │   ├── Prescriptions.jsx   # Prescription list
│   │       │   ├── PrescriptionDetails.jsx # Prescription details
│   │       │   ├── Billing.jsx         # Billing & payments
│   │       │   ├── PatientProfile.jsx  # Patient profile
│   │       │   └── UpdatePatientProfile.jsx # Edit patient profile
│   │       │
│   │       └── 📁 DoctorDashBoard/     # Doctor dashboard pages
│   │           ├── DoctorPortal.jsx    # Doctor layout
│   │           ├── NewDoctorDashboard.jsx # Doctor dashboard home
│   │           ├── DoctorProfile.jsx   # Doctor profile
│   │           ├── UpdateDoctorProfile.jsx # Edit doctor profile
│   │           ├── PatientsPage.jsx    # Patient management
│   │           ├── AppointmentsPage.jsx # Appointment management
│   │           ├── Prescription.jsx    # Prescription creation
│   │           ├── FrontDeskPage.jsx   # Front desk communication
│   │           ├── AnalyticsPage.jsx   # Analytics & charts
│   │           ├── DoctorLeave.jsx     # Leave requests
│   │           └── DoctorCalendar.jsx  # Schedule calendar
│   │
│   ├── 📁 routes/                      # Routing configuration
│   │   ├── Route.jsx                   # Main route definitions
│   │   └── PrivateRoutes.jsx           # Protected route wrapper
│   │
│   ├── 📁 style/                       # Global styles
│   │   └── index.css                   # Global CSS & Tailwind
│   │
│   ├── 📁 test/                        # Unit tests (44 test files)
│   │   ├── AdminDashboard.test.js      # Admin dashboard tests
│   │   ├── AdminLayout.test.js         # Admin layout tests
│   │   ├── AdminProfile.test.js        # Admin profile tests
│   │   ├── UpdateAdminProfile.test.js  # Update admin profile tests
│   │   ├── AssignDoctor.test.js        # Assign doctor tests
│   │   ├── HospitalDetails.test.js     # Hospital details tests
│   │   ├── HospitalsList.test.js       # Hospitals list tests
│   │   ├── UsersList.test.js           # Users list tests
│   │   ├── CreateAdmin.test.js         # Create admin tests
│   │   ├── CreateHospital.test.js      # Create hospital tests
│   │   ├── HelpDesk.test.js            # Help desk tests
│   │   ├── HelpDeskDashboard.test.js   # Help desk dashboard tests
│   │   ├── HelpDeskAppointments.test.js # Help desk appointments tests
│   │   ├── DoctorCalendar.test.js      # Doctor calendar tests
│   │   └── ... (30+ more test files)
│   │
│   ├── 📁 featuretest/                 # Feature integration tests
│   │   ├── AuthPages.test.js           # Authentication flow tests
│   │   ├── DoctorFeature.test.js       # Doctor feature tests
│   │   └── PatientFeature.test.js      # Patient feature tests
│   │
│   ├── 📁 utils/                       # Utility functions
│   │   └── avatarUtils.js              # Avatar helper functions
│   │
│   └── 📁 examples/                    # Example/demo components
│
├── 📁 node_modules/                    # Dependencies (auto-generated)
│
├── 📁 dist/                            # Production build (auto-generated)
│
├── 📄 package.json                     # Project dependencies & scripts
├── 📄 package-lock.json                # Dependency lock file
├── 📄 vite.config.js                   # Vite configuration
├── 📄 tailwind.config.js               # Tailwind configuration (root)
├── 📄 jest.config.js                   # Jest test configuration
├── 📄 jest.setup.js                    # Jest setup file
├── 📄 babel.config.js                  # Babel configuration
├── 📄 eslint.config.js                 # ESLint configuration
├── 📄 .env                             # Environment variables
├── 📄 .gitignore                       # Git ignore rules
├── 📄 README.md                        # Project documentation
├── 📄 index.html                       # HTML entry point
├── 📄 PROJECT_ROUTES.txt               # This documentation file
├── 📄 Projectoverview.txt              # Project overview document
└── 📄 Features_test.txt                # Feature testing checklist
  Purpose: React Context providers
  Pattern: Global state management
  Contains: AuthContext for authentication state


┌──────────────────────────────────────────────────────────────────────────┐
│ FILE NAMING CONVENTIONS                                                  │
└──────────────────────────────────────────────────────────────────────────┘

Components:     PascalCase.jsx          (e.g., AdminDashboard.jsx)
Services:       camelCase.js            (e.g., adminServices.js)
Tests:          PascalCase.test.js      (e.g., AdminDashboard.test.js)
Utilities:      camelCase.js            (e.g., avatarUtils.js)
Hooks:          useCamelCase.js         (e.g., useDebounce.js)
Styles:         kebab-case.css          (e.g., index.css)
Config:         kebab-case.js           (e.g., vite.config.js)


================================================================================
3. ROUTE SUMMARY TABLE
================================================================================

┌─────────────────────────────────┬──────────────────┬─────────────────────┐
│ Route Path                      │ Access Level     │ Component           │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ PUBLIC ROUTES                   │                  │                     │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ /                               │ Public           │ LandingPage         │
│ /login                          │ Public           │ LoginPage           │
│ /register                       │ Public           │ RegisterPage        │
│ /forgotpassword                 │ Public           │ ForgotPassword      │
│ /reset-password/:token          │ Public           │ ResetPassword       │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ PATIENT ROUTES                  │                  │                     │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ /home                           │ Patient          │ Home (Layout)       │
│ /home (index)                   │ Patient          │ DashboardHome       │
│ /home/appointments              │ Patient          │ Appointments        │
│ /home/records                   │ Patient          │ MedicalRecords      │
│ /home/aisymptomchecker          │ Patient          │ Messages            │
│ /home/prescriptions             │ Patient          │ Prescriptions       │
│ /home/prescriptions/:id         │ Patient          │ PrescriptionDetails │
│ /home/billing                   │ Patient          │ Billing             │
│ /home/patient/profile           │ Patient          │ PatientProfile      │
│ /home/patient/profile/edit      │ Patient          │ UpdatePatientProfile│
│ /home/settings                  │ Patient          │ Settings            │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ DOCTOR ROUTES                   │                  │                     │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ /doctor                         │ Doctor           │ DoctorPortal (Layout)│
│ /doctor (index)                 │ Doctor           │ NewDoctorDashboard  │
│ /doctor/profile                 │ Doctor           │ DoctorProfile       │
│ /doctor/profile/edit            │ Doctor           │ UpdateDoctorProfile │
│ /doctor/patients                │ Doctor           │ PatientsPage        │
│ /doctor/appointments            │ Doctor           │ AppointmentsPage    │
│ /doctor/prescription            │ Doctor           │ Prescription        │
│ /doctor/frontdesk               │ Doctor           │ FrontDeskPage       │
│ /doctor/analytics               │ Doctor           │ AnalyticsPage       │
│ /doctor/leaves                  │ Doctor           │ DoctorLeave         │
│ /doctor/calendar                │ Doctor           │ DoctorCalendar      │
│ /doctor/settings                │ Doctor           │ Settings            │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ ADMIN ROUTES                    │                  │                     │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ /admin                          │ Admin/Super-Admin│ AdminLayout (Layout)│
│ /admin (index)                  │ Admin/Super-Admin│ AdminDashboard      │
│ /admin/profile                  │ Admin/Super-Admin│ AdminProfile        │
│ /admin/profile/edit             │ Admin/Super-Admin│ UpdateAdminProfile  │
│ /admin/users                    │ Admin/Super-Admin│ UsersList           │
│ /admin/hospitals                │ Admin/Super-Admin│ HospitalsList       │
│ /admin/hospitals/:id            │ Admin/Super-Admin│ HospitalDetails     │
│ /admin/doctors                  │ Admin/Super-Admin│ UsersList (Doctor)  │
│ /admin/admins                   │ Admin/Super-Admin│ UsersList (Admin)   │
│ /admin/patients                 │ Admin/Super-Admin│ UsersList (Patient) │
│ /admin/helpdesks                │ Admin/Super-Admin│ UsersList (Helpdesk)│
│ /admin/create-admin             │ Admin/Super-Admin│ CreateAdmin         │
│ /admin/create-doctor            │ Admin/Super-Admin│ CreateDoctor        │
│ /admin/create-helpdesk          │ Admin/Super-Admin│ CreateHelpDesk      │
│ /admin/create-hospital          │ Admin/Super-Admin│ CreateHospital      │
│ /admin/assign-doctor            │ Admin/Super-Admin│ AssignDoctor        │
│ /admin/assign-helpdesk          │ Admin/Super-Admin│ AssignHelpDesk      │
│ /admin/broadcast                │ Admin/Super-Admin│ Broadcast           │
│ /admin/audits                   │ Admin/Super-Admin│ AuditLogs           │
│ /settings                       │ Admin/Super-Admin│ Settings            │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ HELP DESK ROUTES                │                  │                     │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ /helpdesk                       │ Admin/Helpdesk   │ HelpDesk (Layout)   │
│ /helpdesk (index)               │ Admin/Helpdesk   │ HelpDeskDashboard   │
│ /helpdesk/appointments          │ Admin/Helpdesk   │ HelpDeskAppointments│
│ /helpdesk/profile               │ Admin/Helpdesk   │ HelpDeskProfile     │
│ /helpdesk/profile/edit          │ Admin/Helpdesk   │ UpdateHelpDeskProfile│
│ /helpdesk/messages              │ Admin/Helpdesk   │ DoctorMessages      │
│ /helpdesk/create-doctor         │ Admin/Helpdesk   │ CreateDoctor        │
│ /helpdesk/leaves                │ Admin/Helpdesk   │ HelpDeskLeaves      │
│ /helpdesk/settings              │ Admin/Helpdesk   │ Settings            │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ ERROR ROUTES                    │                  │                     │
├─────────────────────────────────┼──────────────────┼─────────────────────┤
│ * (404)                         │ Public           │ Page Not Found      │
└─────────────────────────────────┴──────────────────┴─────────────────────┘


================================================================================
3. DETAILED ROUTE DESCRIPTIONS
================================================================================

┌──────────────────────────────────────────────────────────────────────────┐
│ PUBLIC ROUTES                                                            │
└──────────────────────────────────────────────────────────────────────────┘

/
  Component: LandingPage
  Description: Main landing page for the application
  Access: Public
  Features: Marketing content, login/register links

/login
  Component: LoginPage
  Description: User authentication page
  Access: Public
  Features: Email/password login, role-based redirect

/register
  Component: RegisterPage
  Description: New user registration
  Access: Public
  Features: Patient registration form

/forgotpassword
  Component: ForgotPassword
  Description: Password recovery initiation
  Access: Public
  Features: Email-based password reset request

/reset-password/:token
  Component: ResetPassword
  Description: Password reset with token validation
  Access: Public
  Parameters: token - Reset token from email


┌──────────────────────────────────────────────────────────────────────────┐
│ PATIENT ROUTES (Role: patient)                                           │
└──────────────────────────────────────────────────────────────────────────┘

/home
  Component: Home (Layout)
  Description: Patient dashboard layout with navigation
  Features: Sidebar, navbar, theme toggle

/home (index)
  Component: DashboardHome
  Description: Patient dashboard overview
  Features: Quick stats, upcoming appointments, recent activity

/home/appointments
  Component: Appointments
  Description: View and manage appointments
  Features: Book appointments, view history, cancel appointments

/home/records
  Component: MedicalRecords
  Description: Patient medical records
  Features: View medical history, test results, documents

/home/aisymptomchecker
  Component: Messages
  Description: AI-powered symptom checker
  Features: Symptom analysis, doctor recommendations

/home/prescriptions
  Component: Prescriptions
  Description: View all prescriptions
  Features: Prescription list, download PDFs

/home/prescriptions/:id
  Component: PrescriptionDetails
  Description: Detailed prescription view
  Parameters: id - Prescription ID

/home/billing
  Component: Billing
  Description: Billing and payment history
  Features: View invoices, payment status

/home/patient/profile
  Component: PatientProfile
  Description: Patient profile information
  Features: View personal details, medical info

/home/patient/profile/edit
  Component: UpdatePatientProfile
  Description: Edit patient profile
  Features: Update personal info, medical history

/home/settings
  Component: Settings
  Description: Account settings
  Features: Theme, notifications, preferences


┌──────────────────────────────────────────────────────────────────────────┐
│ DOCTOR ROUTES (Role: doctor)                                             │
└──────────────────────────────────────────────────────────────────────────┘

/doctor
  Component: DoctorPortal (Layout)
  Description: Doctor dashboard layout
  Features: Sidebar navigation, profile menu

/doctor (index)
  Component: NewDoctorDashboard
  Description: Doctor dashboard home
  Features: Today's appointments, patient stats, calendar

/doctor/profile
  Component: DoctorProfile
  Description: Doctor profile view
  Features: Professional details, specialties, bio

/doctor/profile/edit
  Component: UpdateDoctorProfile
  Description: Edit doctor profile
  Features: Update qualifications, specialties, availability

/doctor/patients
  Component: PatientsPage
  Description: Patient list management
  Features: Search patients, view patient details

/doctor/appointments
  Component: AppointmentsPage
  Description: Appointment management
  Features: View appointments, start consultation, cancel

/doctor/prescription
  Component: Prescription
  Description: Create prescriptions
  Features: AI prescription generation, manual entry, PDF export

/doctor/frontdesk
  Component: FrontDeskPage
  Description: Communication with front desk
  Features: Real-time messaging, socket.io integration

/doctor/analytics
  Component: AnalyticsPage
  Description: Doctor performance analytics
  Features: Charts, statistics, patient trends

/doctor/leaves
  Component: DoctorLeave
  Description: Leave management
  Features: Request leave, view leave history

/doctor/calendar
  Component: DoctorCalendar
  Description: Schedule calendar view
  Features: Weekly/monthly view, availability management

/doctor/settings
  Component: Settings
  Description: Doctor account settings


┌──────────────────────────────────────────────────────────────────────────┐
│ ADMIN ROUTES (Role: super-admin, admin)                                  │
└──────────────────────────────────────────────────────────────────────────┘

/admin
  Component: AdminLayout (Layout)
  Description: Admin panel layout
  Features: Advanced navigation, search, filters

/admin (index)
  Component: AdminDashboard
  Description: Admin dashboard overview
  Features: System stats, user counts, hospital metrics

/admin/profile
  Component: AdminProfile
  Description: Admin profile view

/admin/profile/edit
  Component: UpdateAdminProfile
  Description: Edit admin profile

/admin/users
  Component: UsersList
  Description: All users management
  Features: Search, filter by role, edit, delete

/admin/hospitals
  Component: HospitalsList
  Description: Hospital directory
  Features: List hospitals, status management, ratings

/admin/hospitals/:id
  Component: HospitalDetails
  Description: Hospital details and assigned doctors
  Parameters: id - Hospital ID

/admin/doctors
  Component: UsersList (role="doctor")
  Description: Doctor management
  Features: View doctors, specialties, edit

/admin/admins
  Component: UsersList (role="admin")
  Description: Admin users management

/admin/patients
  Component: UsersList (role="patient")
  Description: Patient management

/admin/helpdesks
  Component: UsersList (role="helpdesk")
  Description: Front desk staff management

/admin/create-admin
  Component: CreateAdmin
  Description: Create new admin user
  Features: Form validation, password generation

/admin/create-doctor
  Component: CreateDoctor
  Description: Create new doctor
  Features: Specialty selection, qualification input

/admin/create-helpdesk
  Component: CreateHelpDesk
  Description: Create front desk staff

/admin/create-hospital
  Component: CreateHospital
  Description: Register new hospital
  Features: Hospital details, contact info

/admin/assign-doctor
  Component: AssignDoctor
  Description: Assign doctor to hospital
  Features: Doctor-hospital mapping, specialty assignment

/admin/assign-helpdesk
  Component: AssignHelpDesk
  Description: Assign help desk to hospital

/admin/broadcast
  Component: Broadcast
  Description: Send broadcast messages
  Features: Email/SMS notifications to users

/admin/audits
  Component: AuditLogs
  Description: System audit logs
  Features: Activity tracking, user actions

/settings
  Component: Settings
  Description: Admin settings


┌──────────────────────────────────────────────────────────────────────────┐
│ HELP DESK ROUTES (Role: admin, helpdesk)                                 │
└──────────────────────────────────────────────────────────────────────────┘

/helpdesk
  Component: HelpDesk (Layout)
  Description: Help desk dashboard layout

/helpdesk (index)
  Component: HelpDeskDashboard
  Description: Help desk dashboard
  Features: Today's appointments, quick actions

/helpdesk/appointments
  Component: HelpDeskAppointments
  Description: Manage appointments
  Features: Book, reschedule, cancel appointments

/helpdesk/profile
  Component: HelpDeskProfile
  Description: Help desk profile view

/helpdesk/profile/edit
  Component: UpdateHelpDeskProfile
  Description: Edit help desk profile

/helpdesk/messages
  Component: DoctorMessages
  Description: Communication with doctors
  Features: Real-time messaging, socket.io

/helpdesk/create-doctor
  Component: CreateDoctor
  Description: Register new doctor (delegated admin task)

/helpdesk/leaves
  Component: HelpDeskLeaves
  Description: Manage doctor leave requests
  Features: Approve/reject leaves

/helpdesk/settings
  Component: Settings
  Description: Help desk settings



┌──────────────────────────────────────────────────────────────────────────┐
│ ROLE-BASED ACCESS CONTROL (RBAC)                                         │
└──────────────────────────────────────────────────────────────────────────┘

Component: PrivateRoutes
Purpose: Protects routes based on user roles

Role Hierarchy:
┌─────────────────┬────────────────────────────────────────────────────┐
│ Role            │ Access Level                                       │
├─────────────────┼────────────────────────────────────────────────────┤
│ super-admin     │ Full system access (all admin routes)             │
│ admin           │ Admin + Help Desk routes                          │
│ doctor          │ Doctor routes only                                 │
│ patient         │ Patient routes only                                │
│ helpdesk        │ Help Desk routes only                              │
└─────────────────┴────────────────────────────────────────────────────┘

Access Matrix:
- Patient routes: Only "patient" role
- Doctor routes: Only "doctor" role
- Admin routes: "super-admin" OR "admin"
- Help Desk routes: "admin" OR "helpdesk"

Unauthorized Access:
- Attempting to access protected route without proper role
- Redirects to login page
- Shows error toast notification


┌──────────────────────────────────────────────────────────────────────────┐
│ COMMON USER FLOWS                                                        │
└──────────────────────────────────────────────────────────────────────────┘

Patient Appointment Booking:
/home → /home/appointments → Select doctor → Book → Confirmation

Doctor Prescription Creation:
/doctor → /doctor/appointments → Start consultation → /doctor/prescription
→ Generate/Create → Save & Download PDF

Admin User Management:
/admin → /admin/users → Search/Filter → Edit/Delete → Confirm

Help Desk Appointment Management:
/helpdesk → /helpdesk/appointments → View/Book/Cancel → Update status


================================================================================
5. PACKAGES OVERVIEW
================================================================================

┌──────────────────────────────────────────────────────────────────────────┐
│ PRODUCTION DEPENDENCIES                                                  │
└──────────────────────────────────────────────────────────────────────────┘

Core Framework:
  react                    ^19.2.0      - UI library
  react-dom                ^19.2.0      - React DOM renderer
  vite                     7.2.5        - Build tool (rolldown-vite)

Routing & State:
  react-router-dom         ^7.9.6       - Client-side routing
  @reduxjs/toolkit         ^2.10.1      - State management
  react-redux              ^9.2.0       - React bindings for Redux

Styling:
  tailwindcss              ^4.1.17      - Utility-first CSS framework
  @tailwindcss/vite        ^4.1.17      - Tailwind Vite plugin

UI Components & Icons:
  lucide-react             ^0.554.0     - Icon library
  react-icons              ^5.5.0       - Additional icons

HTTP & Real-time:
  axios                    ^1.13.2      - HTTP client
  socket.io-client         ^4.8.1       - WebSocket client

Charts & Visualization:
  apexcharts               ^5.3.6       - Charting library
  react-apexcharts         ^1.8.0       - React wrapper for ApexCharts

PDF & Image Processing:
  html2canvas              ^1.4.1       - HTML to canvas conversion
  jspdf                    ^3.0.4       - PDF generation
  react-easy-crop          ^5.5.5       - Image cropping

Utilities:
  react-hot-toast          ^2.6.0       - Toast notifications
  file-selector            ^2.1.2       - File selection utilities


┌──────────────────────────────────────────────────────────────────────────┐
│ DEVELOPMENT DEPENDENCIES                                                 │
└──────────────────────────────────────────────────────────────────────────┘

Build Tools:
  @vitejs/plugin-react     ^5.1.1       - Vite React plugin
  vite                     7.2.5        - Build tool (rolldown-vite)

Testing:
  jest                     ^30.2.0      - Testing framework
  @testing-library/react   ^16.3.0      - React testing utilities
  @testing-library/jest-dom ^6.9.1      - Jest DOM matchers
  jest-environment-jsdom   ^30.2.0      - JSDOM environment for Jest
  babel-jest               ^30.2.0      - Babel transformer for Jest

Babel:
  @babel/core              ^7.28.5      - Babel compiler
  @babel/preset-env        ^7.28.5      - Babel preset for env
  @babel/preset-react      ^7.28.5      - Babel preset for React
  babel-plugin-transform-vite-meta-env ^1.0.3 - Vite env transformer

Linting:
  eslint                   ^9.39.1      - JavaScript linter
  @eslint/js               ^9.39.1      - ESLint JavaScript config
  eslint-plugin-react-hooks ^7.0.1      - React Hooks linting
  eslint-plugin-react-refresh ^0.4.24   - React Refresh linting

TypeScript (Type Definitions):
  @types/node              ^24.10.1     - Node.js type definitions
  @types/react             ^19.2.5      - React type definitions
  @types/react-dom         ^19.2.3      - React DOM type definitions

Utilities:
  globals                  ^16.5.0      - Global variables
  identity-obj-proxy       ^3.0.0       - CSS module mocking


┌──────────────────────────────────────────────────────────────────────────┐
│ PACKAGE USAGE BY FEATURE                                                 │
└──────────────────────────────────────────────────────────────────────────┘

Authentication & Authorization:
  - axios (API calls)
  - react-router-dom (protected routes)
  - react-hot-toast (notifications)

Real-time Features:
  - socket.io-client (Doctor-HelpDesk messaging)

Prescription Management:
  - html2canvas (HTML to image)
  - jspdf (PDF generation)
  - react-hot-toast (success/error messages)

Analytics Dashboard:
  - apexcharts (charts)
  - react-apexcharts (React integration)

Profile Management:
  - react-easy-crop (avatar cropping)
  - file-selector (file uploads)

UI/UX:
  - tailwindcss (styling)
  - lucide-react (icons)
  - react-icons (additional icons)
  - react-hot-toast (notifications)

State Management:
  - @reduxjs/toolkit (global state)
  - react-redux (React bindings)


┌──────────────────────────────────────────────────────────────────────────┐
│ SCRIPTS                                                                  │
└──────────────────────────────────────────────────────────────────────────┘

npm run dev       - Start development server (Vite)
npm run build     - Build for production
npm run preview   - Preview production build
npm run lint      - Run ESLint
npm test          - Run Jest tests


================================================================================
END OF DOCUMENTATION
================================================================================

Last Updated: 2025-12-12
Maintained by: MSCureChain Development Team
