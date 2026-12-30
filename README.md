# ✨ Grand Moments – Function Hall Booking Platform

<p align="center">
  <strong>🏛️ Discover. Celebrate. Create Beautiful Memories.</strong>
</p>

A modern, elegant and interactive function hall booking platform designed to make planning weddings, receptions, engagements, birthdays and special celebrations easier.

Grand Moments provides two dedicated portals: a **Customer Portal** for discovering and booking venues and an **Owner Portal** for managing halls, bookings, availability, customers and payments.

---

## 🌟 Project Highlights

- 🏛️ **Multiple Function Halls** – Explore different venues with photos, facilities, capacity and pricing.
- 👤 **Customer Portal** – Register, sign in, explore venues and manage bookings.
- 🔐 **Owner Portal** – Dedicated owner authentication and management dashboard.
- 📅 **Smart Booking Calendar** – View availability and manage reservations.
- 💛 **Metallic Calendar Theme** – Elegant champagne gold, rose gold pink and shiny silver.
- 🎉 **Holiday Management** – Add, edit and manage holidays and blocked dates.
- 🕒 **Flexible Time Slots** – Select suitable event sessions and durations.
- 💳 **Payment Tracking** – Track advances, payments and outstanding balances.
- 📊 **Owner Analytics** – View bookings, revenue and upcoming events.
- 📱 **Responsive Design** – Designed for desktop, tablet and mobile.
- ✨ **Premium UI** – Elegant typography, smooth animations and luxurious styling.

---

## 🎨 Calendar Availability System

The calendar uses a premium metallic color theme to make availability easy to understand.

| Color | Meaning |
|---|---|
| 🟡 Champagne Gold | Completely Booked |
| 🌸 Rose Gold Pink | Partially Booked |
| 🩶 Shiny Silver | Fully Available |
| ⚪ Light Grey | Holiday / Unavailable |

### 📆 January 2027 Demo Calendar

The project includes sample booking records to demonstrate calendar availability.

- 🟡 8 completely booked dates
- 🌸 9 partially booked dates
- 🩶 11 fully available dates
- ⚪ 3 holiday dates

**Demo holidays:**
- January 14 – Makar Sankranti
- January 15 – Pongal / Kanuma
- January 26 – Republic Day

Customer calendar dates use a circular design, while the owner calendar preserves its existing date-cell shape.

---

## 🏛️ Function Halls

The platform showcases six sample venues:

| Venue | Capacity | Suitable For |
|---|---:|---|
| 👑 Grand Palace Hall | 1,500 | Weddings & Receptions |
| 💎 Royal Celebration Hall | 1,000 | Weddings & Engagements |
| ✨ Crystal Banquet Hall | 500 | Birthdays & Engagements |
| 🌿 Emerald Convention Hall | 2,000 | Grand Weddings & Corporate Events |
| 🤍 Pearl Mini Function Hall | 300 | Small Functions & Birthdays |
| 🌸 Royal Garden Venue | 800 | Outdoor Weddings & Receptions |

*Venue information and pricing are sample project data and should be verified before public use.*

---

## 👥 Two Dedicated Portals

### 👤 Customer Portal

Customers can:

- Create an account and sign in.
- Explore available function halls.
- View venue information and images.
- Check calendar availability.
- Select event dates and time slots.
- Submit booking requests.
- View booking status and payment information.
- Request booking cancellations.

### 🔑 Owner Portal

Owners can:

- View the business dashboard.
- Manage function halls and venue details.
- View daily, weekly and monthly calendars.
- Approve or reject booking requests.
- Add manual bookings.
- Manage customers and booking records.
- Add, edit and remove holidays.
- Block and unblock dates.
- Track payments and outstanding balances.
- View reports and revenue summaries.
- Configure booking settings.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| ⚛️ React | User interface |
| ▲ Next.js | Full-stack application framework |
| 📘 TypeScript | Type safety |
| 🎨 Tailwind CSS | Styling and responsive layouts |
| 🗄️ Supabase | Planned/available hosted database integration |
| 🔐 Node.js APIs | Server-side functionality |
| 📅 Custom Availability Engine | Booking and time-slot management |
| 🚀 Vercel | Deployment platform |
| 🐙 GitHub | Version control |

---

## 📂 Project Structure

```text
Grand-Moments/
│
├── public/                  # Images and static assets
│
├── src/
│   ├── app/
│   │   ├── owner/           # Owner portal
│   │   ├── dashboard/       # Customer dashboard
│   │   ├── login/           # Customer login
│   │   ├── api/             # API routes
│   │   └── ...              # Other application pages
│   │
│   ├── components/          # Reusable UI components
│   │
│   └── lib/
│       └── server/          # Server-side utilities
│
├── supabase/                # Database migrations
├── .env.example             # Environment variable template
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/rupakanakala16-design/Grand-Moments.git
```

### 2️⃣ Open the project

```bash
cd Grand-Moments
```

### 3️⃣ Install dependencies

```bash
npm install
```

### 4️⃣ Configure environment variables

Create a `.env.local` file using `.env.example` as a reference.

Add the required environment variables and valid credentials.

Never upload `.env.local` or private credentials to GitHub.

### 5️⃣ Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🧪 Testing & Quality Checks

Run these commands before pushing changes:

```bash
npm run lint
```

```bash
npx tsc --noEmit
```

```bash
npm run build
```

### Latest Reported Verification

- ✅ ESLint: 0 errors, 0 warnings
- ✅ TypeScript: Passed
- ✅ Production build: 55/55 routes compiled
- ✅ January 2027 booking overlap audit: 0 overlaps across 34 bookings

*These results reflect the latest reported local verification, not a guarantee that every production integration is configured.*

---

## 🌐 Deployment

The project repository:

🐙 **GitHub:**  
https://github.com/rupakanakala16-design/Grand-Moments

🚀 **Deployment Platform:** Vercel

Connect the GitHub repository to Vercel, configure the required production environment variables and deploy the `main` branch.

Before accepting real bookings, configure and verify:

- Hosted database persistence.
- Production authentication and session security.
- Shared booking availability across deployments.
- Payment gateway verification and webhooks.
- Production business information and contact details.

**Important:** The local demo JSON database is not suitable for persistent production storage on Vercel. A verified hosted database integration is required for live bookings.

---

## 🔒 Security

- 🔐 Protected customer and owner routes.
- 🍪 HTTP-only session cookies.
- 🔑 Password hashing and verification.
- 🛡️ Server-side owner authorization.
- 🚫 Environment secrets excluded from Git.
- 📋 Booking availability and overlap validation.

---

## 🎯 Project Goals

Grand Moments aims to simplify function hall discovery and reservation management through a beautiful, user-friendly digital platform.

Our goal is to connect customers with suitable venues while helping owners manage their businesses more efficiently.

---

## 👩‍💻 Developer

**Developed by:** Rupa Kankala

🎓 B.Tech – Computer Science and Engineering

🏫 NxtWave Institute of Advanced Technology (NIAT)

💻 GitHub: [rupakanakala16-design](https://github.com/rupakanakala16-design)

---

<p align="center">
  💛 <strong>Grand Moments</strong>
  <br/>
  <em>Every Celebration Deserves a Grand Beginning.</em>
  <br/>
  ✨ Made with passion and creativity.
</p>
