INCAMPUS — MOBILE-FIRST SUSTAINABLE CAMPUS PROTOTYPE
====================================================

1. HOW TO RUN
-------------
Prerequisites: Node.js 18+
1) cd incampus
2) npm install  (Windows PowerShell: npm.cmd install)
3) npm run dev  (Windows PowerShell: npm.cmd run dev)
4) Open the local Vite URL in your browser (mobile view or desktop).
5) Sign in via the Student Portal (ID or .edu email) or click "One-Click Demo Login".

2. MODULES & NEW FEATURES
-------------------------
- Energy (src/Energy.jsx): 3-floor smart zoning (Floors 2-3 locked until Floor 1 >= 85%),
  86% toggle unlocking Floor 2 Micro-Zone A only, desk grid, QR Check-In/Out, Eco Breaks,
  Group individual check-in (power off at 0), and short-slot PC reroute.
- 2-Hour Presence Check (src/Check.jsx): Every 2 hours of an active study session,
  InCampus triggers an in-app + email check notification with a live 02:00 countdown.
  Students can confirm "Still Studying", take a Break (power cut to 0W), or "Finish & Check Out".
  If 02:00 expires with no response, desk power automatically cuts off (0W) to stop energy waste.
- Food (src/Food.jsx): Break + budget meal router (total = 2*walk + queue + eat),
  elimination reasons, >20% average leftover Smart Portion Nudge (80%, +15 GP),
  and Smart Tray Scale (<=15% +10 GP, >15% -10 GP with recovery hint).
- Circular (src/Circular.jsx): Peer sharing for books, calculators, chargers, and dorm lamps
  with QR Pick Up / Return, TL saved, and CO2 avoided.
- Impact (src/Impact.jsx): Before vs After counters with Simulated Estimate badges,
  expandable Assumptions, GP ledger history, and Limitations.
- Quick Guide (src/QuickGuide.jsx): 4-step onboarding, GP rules cheat sheet, and
  interactive 90-second hackathon demo launcher.

3. SIMULATION ASSUMPTIONS & FORMULAS
------------------------------------
Every numerical projection carries a "Simulated Estimate" badge:
- Energy: kWh = (Power in Watts x Active Hours) / 1000
  * Standard Desk: 35 W | PC Workstation: 140 W | Group Table: 180 W
- Food Time: total = (2 x walk) + queue + eat
- GP Economy: Ledger-based balance = sum of transactions, 60 GP/day cap, duplicate protection.
  * Tiers: Eco Starter (<100 GP), Green Builder (100-299 GP), Campus Guardian (300+ GP).
- Campus Scaling (1,000 Students): 0.42 kg CO2/kWh and 2.5 kg CO2/kg food waste.

4. AI & OPEN-SOURCE DISCLOSURE
------------------------------
- Open-Source Libraries: React (MIT), Vite (MIT), Tailwind CSS (MIT). Zero extra packages.
- AI Assistance: Used for UI scaffolding, reducer structure, and scenario verification.

5. KEY LIMITATION
-----------------
Hardware & Campus Infrastructure Simulation: Runs entirely in-browser without physical
smart-desk relays, BMS/HVAC controls, cafeteria scales, or live university SSO/push servers.
All power switching, 2-hour notifications, QR scans, and 1,000-student projections are simulated.
