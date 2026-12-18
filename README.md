# InCampus — Sustainable Campus Portal (v2.0)

One unified mobile-first student portal connecting **Smart Campus Energy**, **Zero-Waste Dining**, **AI-Matched Circular Sharing**, **Spendable Green Point Rewards**, and a **Live AI Campus Assistant**.

## Key Features

- **Smart Energy & 3-Floor Zoning (`src/Energy.jsx`):** Floors 2–3 stay locked (`0 W`) until Floor 1 reaches `≥ 85%` occupancy. Includes QR Check-In/Out, Eco Breaks, Group Table check-ins, and short-slot PC-to-Standard rerouting.
- **2-Hour Presence Check (`src/Check.jsx`):** Every 2 hours, an active desk triggers a `02:00` countdown notification so forgotten desks automatically power off (`0 W`).
- **Deterministic Meal Router & Smart Scale (`src/Food.jsx`):** Filters venues by `total = 2×walk + queue + eat` and budget, prioritizes rescued meals, triggers an 80% Smart Portion nudge (`>20%` rolling leftover), and scores tray leftovers (`≤15%` `+10 GP`).
- **Circular Sharing + AI Course Compatibility (`src/Circular.jsx`):** Automatically parses the student's **class year (1st–4th Year)** from their Student ID (e.g., `2026xxxx` → 1st Year, `2023xxxx` → 4th Year) and scores every textbook & study item (`0–100%`) against their semester curriculum.
- **GP Rewards Store (`src/Rewards.jsx`):** Spend earned Green Points on free campus coffee, 50% off cafeteria trays, 20 free library prints, extended circular loans, priority study rooms, or planting a campus tree—complete with simulated QR vouchers and append-only ledger auditing.
- **AI Campus Assistant (`src/Chatbot.jsx`):** Floating English AI assistant connected to live app state. Answers questions about your class year & course-matched books, live library floor occupancy, cafeteria queues, where to spend GP, and general campus hours.

## Run Locally

```bash
npm install
npm run dev
```

*(Windows PowerShell: use `npm.cmd install` and `npm.cmd run dev`)*

## Tech Stack

- React 19 + Vite 6 + Tailwind CSS v4 (zero extra external dependencies)
- Pure deterministic logic (`src/logic.js`) separated from reducer state (`src/store.js`)
