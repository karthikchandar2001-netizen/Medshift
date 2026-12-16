# MedShift — Verified MBBS Locum & Temporary Duty Marketplace

**MedShift** is a full-stack Next.js application connecting **MBBS-graduated doctors** (including NEET-PG / INI-CET aspirants seeking flexible duties) with **verified hospitals, nursing homes, and clinics**—without middlemen, unverified listings, or missed shift opportunities.

---

## Core Capabilities

### 1. Dual Legitimacy Onboarding & RBAC Verification
- **Hospital / Clinic Portal (`/auth/register/hospital`)**: Captures Facility Name, Type (`CLINIC`, `NURSING_HOME`, `MULTI_SPECIALTY`), City, Full Address, Contact Person & Phone, Clinical Establishment License ID, and license file upload. Starts as `PENDING_VERIFICATION`.
- **MBBS Doctor Portal (`/auth/register/doctor`)**: Captures Full Name, Phone/Email, City, State Medical Council / NMC Registration Number, Graduation Year, and certificate upload. Starts as `PENDING_VERIFICATION`.
- **Admin Verification Console (`/admin`)**: Displays pending and verified facilities/doctors with 1-click **Approve (Verify)** and **Reject** actions that immediately notify the user.
- **Strict Enforcement**:
  - Only `VERIFIED` hospitals can publish shifts (`POST /api/hospital/shifts` enforces `403` otherwise).
  - Only `VERIFIED` doctors can claim shifts (`POST /api/doctor/apply` enforces `403` otherwise).

### 2. Live Shift Posting, Filtering & 1-Click Booking
- **Hospital Shift Dashboard (`/hospital/dashboard`)**: Post temporary duties (title, department, date, start/end time, ₹ INR payout, meals/accommodation, urgent toggle), review verified applicants, and **Confirm Booking**—which marks the shift `FILLED`, removes it from open listings, and sends booking details to the doctor.
- **Doctor Job Board (`/doctor/jobs`)**: Displays open duties exclusively from `VERIFIED` hospitals with emerald **Verified Facility** badges. Includes filters for **City/Locality**, **Date**, **Department**, **Shift Timing** (`MORNING`, `EVENING`, `NIGHT`, `24HR`), and **Minimum Pay (`₹`)**, plus a **My Applications & Bookings** tab revealing reporting address and verified hospital contact phone upon confirmation.

### 3. Automated "Notify Me" Matching Engine (`lib/matchAlerts.ts`)
- **Custom Alert Rules (`/doctor/alerts`)**: Doctors can configure multiple active alert rules based on Preferred City, Days of Week (e.g., `WEEKENDS` while studying for PG exams), optional Date Range (`startDate` / `endDate`), Shift Timing (`DAY`, `NIGHT`, `MORNING`, `EVENING`, `24HR`), Minimum Payout (`₹`), and Department.
- **Real-Time Dispatch**: Whenever a verified hospital publishes a shift, `matchAlertsForShift()` evaluates all active doctor alert rules (safely handling `null`/optional fields), creates in-app `Notification` records (driving the navbar unread badge), and triggers an in-UI simulated SMS/WhatsApp alert banner.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React icons
- **Database**: SQLite + Prisma ORM (`@prisma/client` v6)
- **Authentication**: Custom HMAC-SHA256 signed HTTP-only cookie sessions (`medshift_session`) + `bcryptjs` password hashing with `DOCTOR`, `HOSPITAL`, and `ADMIN` RBAC

---

## Project Structure

```text
├── app/
│   ├── admin/                  # Admin verification console
│   ├── api/                    # REST route handlers (auth, admin, hospital, doctor, notifications)
│   ├── auth/                   # Login & Doctor/Hospital registration pages
│   ├── doctor/
│   │   ├── alerts/             # "Notify Me" preference rules UI
│   │   └── jobs/               # Live shift feed, filters, claim modal & bookings tab
│   ├── hospital/dashboard/     # Post shifts & confirm doctor bookings
│   ├── layout.tsx              # Root layout (DemoBar, Navbar, footer)
│   └── page.tsx                # Landing page
├── components/
│   ├── DemoBar.tsx             # 1-click role switcher for local testing
│   └── Navbar.tsx              # Responsive nav, verification badge, notification bell & SMS banner
├── lib/
│   ├── auth.ts                 # Cookie signing, session lookup & bcrypt helpers
│   ├── matchAlerts.ts          # Alert matching engine (null-safe filter evaluation)
│   └── prisma.ts               # Singleton Prisma client
├── prisma/
│   ├── schema.prisma           # 7 models + 4 enums
│   └── seed.ts                 # Pre-populated demo dataset
└── test-verification.ts        # Logic & database verification script
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```

3. **Initialize SQLite database & seed sample data**
   ```bash
   npx prisma db push
   npx ts-node --compiler-options "{\"module\":\"CommonJS\"}" prisma/seed.ts
   ```

4. **Run verification & build**
   ```bash
   npx ts-node --compiler-options "{\"module\":\"CommonJS\"}" test-verification.ts
   npm run build
   ```

5. **Start the app**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Seeded Demo Accounts

You can sign in at `/auth/login` or use the top **Interactive Demo Switcher** bar (`NEXT_PUBLIC_ENABLE_DEMO_BAR="true"`):

| Role | Account | Email | Password | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | MedShift Board | `admin@medshift.org` | `admin123` | `VERIFIED` |
| **Hospital** | Vardaan Speciality Clinic | `vardaan@care.org` | `password123` | `VERIFIED` |
| **Hospital** | Prana Emergency Clinic | `prana@care.org` | `password123` | `PENDING_VERIFICATION` |
| **Doctor** | Dr. Rohan Mehta | `doctor.rohan@gmail.com` | `doctor123` | `VERIFIED` |
| **Doctor** | Dr. Vikram Sen | `doctor.vikram@gmail.com` | `doctor123` | `PENDING_VERIFICATION` |

---

## Demo Features
- **Demo Document Upload:** Registration forms store the selected filename in SQLite (`documentUrl` / `licenseUrl`) without external cloud object storage.
- **Demo SMS / WhatsApp Alerts:** Matching shift alerts are displayed via an in-app notification bell and a simulated SMS/WhatsApp banner (no external SMS/WhatsApp API is called).
- **Demo Role Switcher:** Set `NEXT_PUBLIC_ENABLE_DEMO_BAR="false"` (or omit it in production) to hide the quick role-switcher bar.
