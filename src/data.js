// All mock data for InCampus (users, desks across 3 floors, food venues, circular items, meal history)

export const DAILY_GP_CAP = 60;
export const CO2_PER_KWH = 0.42;
export const CO2_PER_KG_FOOD = 2.5;
export const CHECK_INTERVAL_HOURS = 2;
export const CHECK_COUNTDOWN_SECONDS = 120; // 2-minute response window

export const DEMO_USER = {
  studentId: '20230418',
  name: 'Ali Yilmaz',
  email: 'ali.yilmaz@campus.edu',
  department: 'Software Engineering',
};

// Simulated University Student Portal directory (auto-fetches department on login)
export const PORTAL_DIRECTORY = [
  DEMO_USER,
  {
    studentId: '20230512',
    name: 'Zeynep Aydin',
    email: 'zeynep.aydin@campus.edu',
    department: 'Computer Engineering',
  },
  {
    studentId: '20230609',
    name: 'Emre Kaya',
    email: 'emre.kaya@campus.edu',
    department: 'Electrical Engineering',
  },
];

export const INITIAL_DESKS = [
  // Floor 1 (12 desks total; 8 occupied initially = 67% occupancy, below 85% unlock threshold)
  { id: 'F1-PC-01', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'PC', mode: 'Individual', noise: 'Normal', watts: 140, status: 'available' },
  { id: 'F1-PC-02', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'PC', mode: 'Individual', noise: 'Quiet', watts: 140, status: 'occupied' },
  { id: 'F1-PC-03', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'PC', mode: 'Individual', noise: 'Normal', watts: 140, status: 'occupied' },
  { id: 'F1-STD-01', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'available' },
  { id: 'F1-STD-02', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Normal', watts: 35, status: 'available' },
  { id: 'F1-STD-03', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'occupied' },
  { id: 'F1-STD-04', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'occupied' },
  { id: 'F1-STD-05', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Normal', watts: 35, status: 'occupied' },
  { id: 'F1-STD-06', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Normal', watts: 35, status: 'occupied' },
  { id: 'F1-GRP-01', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Group', noise: 'Normal', watts: 180, status: 'available' },
  { id: 'F1-GRP-02', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'PC', mode: 'Group', noise: 'Normal', watts: 260, status: 'occupied' },
  { id: 'F1-STD-07', floor: 1, microZone: 'Main', zone: 'Floor 1 - Main', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'occupied' },

  // Floor 2 - Micro-Zone A (unlocks when Floor 1 >= 85%)
  { id: 'F2A-STD-01', floor: 2, microZone: 'A', zone: 'Floor 2 - Micro-Zone A', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'available' },
  { id: 'F2A-PC-01', floor: 2, microZone: 'A', zone: 'Floor 2 - Micro-Zone A', type: 'PC', mode: 'Individual', noise: 'Normal', watts: 140, status: 'available' },
  { id: 'F2A-GRP-01', floor: 2, microZone: 'A', zone: 'Floor 2 - Micro-Zone A', type: 'Standard', mode: 'Group', noise: 'Normal', watts: 180, status: 'available' },

  // Floor 2 - Micro-Zone B (remains locked when only one micro-zone opens)
  { id: 'F2B-STD-01', floor: 2, microZone: 'B', zone: 'Floor 2 - Micro-Zone B', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'available' },
  { id: 'F2B-PC-01', floor: 2, microZone: 'B', zone: 'Floor 2 - Micro-Zone B', type: 'PC', mode: 'Individual', noise: 'Normal', watts: 140, status: 'available' },

  // Floor 3 (locked to save lighting & HVAC energy)
  { id: 'F3-STD-01', floor: 3, microZone: 'A', zone: 'Floor 3 - Quiet Wing', type: 'Standard', mode: 'Individual', noise: 'Quiet', watts: 35, status: 'available' },
  { id: 'F3-PC-01', floor: 3, microZone: 'A', zone: 'Floor 3 - Quiet Wing', type: 'PC', mode: 'Individual', noise: 'Quiet', watts: 140, status: 'available' },
  { id: 'F3-GRP-01', floor: 3, microZone: 'A', zone: 'Floor 3 - Quiet Wing', type: 'Standard', mode: 'Group', noise: 'Normal', watts: 180, status: 'available' },
];

export const INITIAL_VENUES = [
  {
    id: 'v-main-cafe',
    name: 'Main Cafeteria',
    item: 'Hot 3-Course Tray',
    walk: 6,
    queue: 6,
    eat: 10, // total = 2*6 + 6 + 10 = 28 min
    price: 65,
    normalPrice: 65,
    rescuedStock: 0,
    isRescued: false,
    foodWasteSavedKg: 0,
  },
  {
    id: 'v-rescued-sandwich',
    name: 'Campus Bakery Kiosk',
    item: 'Rescued Sandwich',
    walk: 1,
    queue: 1,
    eat: 4, // total = 2*1 + 1 + 4 = 7 min
    price: 55,
    normalPrice: 85,
    rescuedStock: 9,
    isRescued: true,
    foodWasteSavedKg: 0.35,
  },
  {
    id: 'v-library-grab',
    name: 'Library Express Hub',
    item: 'Rescued Pasta Bowl',
    walk: 2,
    queue: 2,
    eat: 6, // total = 2*2 + 2 + 6 = 12 min
    price: 60,
    normalPrice: 90,
    rescuedStock: 5,
    isRescued: true,
    foodWasteSavedKg: 0.4,
  },
  {
    id: 'v-faculty-bistro',
    name: 'Faculty Bistro',
    item: 'Grilled Chicken Plate',
    walk: 7,
    queue: 10,
    eat: 15, // total = 2*7 + 10 + 15 = 39 min
    price: 115,
    normalPrice: 115,
    rescuedStock: 0,
    isRescued: false,
    foodWasteSavedKg: 0,
  },
];

// Average leftover of last 3 meals = (24 + 28 + 23) / 3 = 25% (>20% triggers 80% portion nudge)
export const INITIAL_MEAL_HISTORY = [
  { id: 'm-1', label: 'Mon Lunch (100% Tray)', leftoverPct: 24, portion: '100%' },
  { id: 'm-2', label: 'Tue Lunch (100% Tray)', leftoverPct: 28, portion: '100%' },
  { id: 'm-3', label: 'Wed Lunch (100% Tray)', leftoverPct: 23, portion: '100%' },
];

export const INITIAL_CIRCULAR_ITEMS = [
  {
    id: 'circ-book-1',
    category: 'book',
    title: 'Clean Code & Algorithms Textbook',
    owner: 'Zeynep A. (CS)',
    status: 'available', // available | borrowed | returned
    savedTL: 450,
    savedCO2: 2.8,
    borrowerGP: 20,
    lenderGP: 20,
    gpBadge: '+20 GP Book',
    scenarioAMatch: false,
  },
  {
    id: 'circ-calc-1',
    category: 'calculator',
    title: 'Casio fx-991EX Scientific Calculator',
    owner: 'Emre K. (EE)',
    status: 'available',
    savedTL: 850,
    savedCO2: 4.5,
    borrowerGP: 5,
    lenderGP: 15,
    gpBadge: '+5 GP Borrower / +15 GP Lender',
    scenarioAMatch: true,
  },
  {
    id: 'circ-charger-1',
    category: 'charger',
    title: '65W USB-C Laptop Charger',
    owner: 'Mert D. (SE)',
    status: 'available',
    savedTL: 620,
    savedCO2: 3.1,
    borrowerGP: 5,
    lenderGP: 15,
    gpBadge: '+5 GP Borrower / +15 GP Lender',
    scenarioAMatch: false,
  },
  {
    id: 'circ-lamp-1',
    category: 'lamp',
    title: 'LED Clip-On Dorm Desk Lamp',
    owner: 'Selin B. (Arch)',
    status: 'available',
    savedTL: 540,
    savedCO2: 3.9,
    borrowerGP: 30,
    lenderGP: 30,
    gpBadge: '+30 GP Dorm Gear',
    scenarioAMatch: false,
  },
];

// Initial ledger from previous days (Balance = 115 GP -> Green Builder; Today's earnings = 0/60 GP)
export const INITIAL_LEDGER = [
  { id: 'tx-seed-1', refId: 'seed-prev-1', label: 'Prior Week Verified Eco Breaks', delta: 75, isToday: false, ts: 'Yesterday' },
  { id: 'tx-seed-2', refId: 'seed-prev-2', label: 'Prior Week Book Exchange', delta: 40, isToday: false, ts: 'Yesterday' },
];
