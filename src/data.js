// All mock data for InCampus (users, curriculum, desks across 3 floors, food venues, circular items, GP rewards, campus info)

export const DAILY_GP_CAP = 60;
export const CO2_PER_KWH = 0.42;
export const CO2_PER_KG_FOOD = 2.5;
export const CHECK_INTERVAL_HOURS = 2;
export const CHECK_COUNTDOWN_SECONDS = 120; // 2-minute response window
export const CURRENT_ACADEMIC_YEAR = 2026; // Fall 2026-2027 semester

export const DEPARTMENTS = [
  'Software Engineering',
  'Computer Engineering',
  'Electrical Engineering',
  'Architecture',
];

export const DEMO_USER = {
  studentId: '20230418',
  name: 'Ali Yilmaz',
  email: 'ali.yilmaz@campus.edu',
  department: 'Software Engineering',
};

// Simulated University Student Portal directory across 1st–4th years
export const PORTAL_DIRECTORY = [
  {
    studentId: '20260114',
    name: 'Elif Demir',
    email: 'elif.demir@campus.edu',
    department: 'Software Engineering',
  },
  {
    studentId: '20250512',
    name: 'Zeynep Aydin',
    email: 'zeynep.aydin@campus.edu',
    department: 'Computer Engineering',
  },
  {
    studentId: '20240609',
    name: 'Emre Kaya',
    email: 'emre.kaya@campus.edu',
    department: 'Electrical Engineering',
  },
  DEMO_USER,
];

// Semester curriculum by department and class year (used for AI Circular book compatibility)
export const CURRICULUM_BY_DEPT = {
  'Software Engineering': {
    1: ['MATH101 Calculus I', 'PHYS101 General Physics', 'SE101 Intro to Programming'],
    2: ['SE201 Data Structures & Algorithms', 'SE204 Object-Oriented Programming', 'MATH202 Discrete Math'],
    3: ['SE301 Software Architecture & Clean Code', 'SE305 Database Systems', 'SE308 Operating Systems'],
    4: ['SE401 Senior Capstone Design', 'SE404 Clean Code & Design Patterns', 'SE412 Distributed Systems'],
  },
  'Computer Engineering': {
    1: ['MATH101 Calculus I', 'PHYS101 General Physics', 'CE101 Programming Fundamentals'],
    2: ['CE201 Data Structures & Algorithms', 'CE205 Digital Logic Design', 'EE201 Circuit Basics'],
    3: ['CE302 Computer Architecture', 'CE306 Software Engineering & Clean Code', 'CE310 Embedded Systems'],
    4: ['CE401 Capstone Project', 'CE408 Machine Learning', 'CE415 Systems Design'],
  },
  'Electrical Engineering': {
    1: ['MATH101 Calculus I', 'PHYS101 Physics I', 'EE102 Engineering Math'],
    2: ['EE201 Fundamentals of Electric Circuits', 'EE204 Signals & Systems', 'MATH204 Differential Equations'],
    3: ['EE301 Electronics & Power Systems', 'EE305 Microprocessors', 'EE309 Control Systems'],
    4: ['EE401 Power & Energy Capstone', 'EE406 Smart Grids', 'EE412 Renewable Energy Systems'],
  },
  Architecture: {
    1: ['ARCH101 Architectural Design Studio I', 'MATH105 Basic Calculus & Geometry', 'ARCH104 Technical Drawing'],
    2: ['ARCH201 Sustainable Building Design', 'ARCH206 Structural Systems', 'ARCH210 Lighting & Acoustics'],
    3: ['ARCH301 Urban Design Studio', 'ARCH305 Environmental Control Systems', 'ARCH308 Materials'],
    4: ['ARCH401 Graduation Project', 'ARCH404 Green Campus Architecture', 'ARCH410 Portfolio Studio'],
  },
};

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
    id: 'circ-book-calc1',
    category: 'book',
    title: 'Calculus: Early Transcendentals (Stewart)',
    owner: 'Caner T. (CE)',
    status: 'available',
    savedTL: 520,
    savedCO2: 3.0,
    borrowerGP: 20,
    lenderGP: 20,
    gpBadge: '+20 GP Book',
    scenarioAMatch: false,
    targetYears: [1],
    targetDepts: ['Software Engineering', 'Computer Engineering', 'Electrical Engineering', 'Architecture'],
    courseCode: 'MATH101 Calculus I',
  },
  {
    id: 'circ-book-dsa',
    category: 'book',
    title: 'Data Structures & Algorithms (C++ / Java)',
    owner: 'Deniz K. (SE)',
    status: 'available',
    savedTL: 480,
    savedCO2: 2.7,
    borrowerGP: 20,
    lenderGP: 20,
    gpBadge: '+20 GP Book',
    scenarioAMatch: false,
    targetYears: [2],
    targetDepts: ['Software Engineering', 'Computer Engineering'],
    courseCode: 'SE201 / CE201 Data Structures',
  },
  {
    id: 'circ-book-1',
    category: 'book',
    title: 'Clean Code & Software Architecture',
    owner: 'Zeynep A. (CS)',
    status: 'available', // available | borrowed | returned
    savedTL: 450,
    savedCO2: 2.8,
    borrowerGP: 20,
    lenderGP: 20,
    gpBadge: '+20 GP Book',
    scenarioAMatch: false,
    targetYears: [3, 4],
    targetDepts: ['Software Engineering', 'Computer Engineering'],
    courseCode: 'SE301 / SE404 Software Architecture',
  },
  {
    id: 'circ-book-circuits',
    category: 'book',
    title: 'Fundamentals of Electric Circuits',
    owner: 'Baris M. (EE)',
    status: 'available',
    savedTL: 560,
    savedCO2: 3.2,
    borrowerGP: 20,
    lenderGP: 20,
    gpBadge: '+20 GP Book',
    scenarioAMatch: false,
    targetYears: [2, 3],
    targetDepts: ['Electrical Engineering', 'Computer Engineering'],
    courseCode: 'EE201 / EE301 Electric Circuits',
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
    targetYears: [1, 2, 3, 4],
    targetDepts: ['Software Engineering', 'Computer Engineering', 'Electrical Engineering'],
    courseCode: 'All Engineering Math & Exam Courses',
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
    targetYears: [1, 2, 3, 4],
    targetDepts: ['All'],
    courseCode: 'Daily Campus & Lab Study Gear',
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
    targetYears: [1, 2, 3, 4],
    targetDepts: ['Architecture', 'All'],
    courseCode: 'Studio & Late-Night Dorm Study',
  },
];

// GP Rewards Store — where students can spend earned Green Points
export const GP_REWARDS = [
  {
    id: 'rew-coffee',
    category: 'Food',
    title: 'Free Filter Coffee or Tea',
    subtitle: 'Bring your reusable cup or scan QR at counter',
    location: 'Campus Bakery Kiosk / Library Hub',
    cost: 25,
    valueLabel: 'Worth ~45 TL',
    icon: 'food',
  },
  {
    id: 'rew-print',
    category: 'Study',
    title: '20 Free Library Print Pages',
    subtitle: 'Double-sided eco print credit synced to student ID',
    location: 'Library Floor 1 Copy Center',
    cost: 35,
    valueLabel: 'Worth ~40 TL',
    icon: 'book',
  },
  {
    id: 'rew-loan',
    category: 'Campus',
    title: '+7 Day Circular Loan Extension',
    subtitle: 'Extend any borrowed textbook or calculator without penalty',
    location: 'Circular Campus Hub',
    cost: 40,
    valueLabel: 'Flexible Study Perk',
    icon: 'circular',
  },
  {
    id: 'rew-cafe50',
    category: 'Food',
    title: '50% Off Main Cafeteria Tray',
    subtitle: 'Valid for hot 3-course lunch or dinner',
    location: 'Main Cafeteria Cashier',
    cost: 45,
    valueLabel: 'Save ~33 TL',
    icon: 'food',
  },
  {
    id: 'rew-room',
    category: 'Study',
    title: 'Priority Quiet Group Room Pass',
    subtitle: 'Unlock 24h early booking for group study tables',
    location: 'Library Floor 1 & 2A',
    cost: 50,
    valueLabel: 'Exam-Week Favorite',
    icon: 'zap',
  },
  {
    id: 'rew-meal',
    category: 'Food',
    title: 'Free Rescued Sandwich or Pasta',
    subtitle: 'Claim any available rescued meal at zero cost',
    location: 'Campus Bakery / Library Express',
    cost: 60,
    valueLabel: 'Worth ~60 TL',
    icon: 'food',
  },
  {
    id: 'rew-tree',
    category: 'Campus',
    title: 'Plant a Campus Tree in Your Name',
    subtitle: 'Verified sustainability badge + campus forest sapling',
    location: 'Campus Sustainability Office',
    cost: 80,
    valueLabel: '~20 kg CO2/yr offset',
    icon: 'leaf',
  },
  {
    id: 'rew-gym',
    category: 'Campus',
    title: 'Campus Gym & Sports 1-Week Pass',
    subtitle: 'Full access to fitness studio & basketball courts',
    location: 'Student Sports Arena',
    cost: 100,
    valueLabel: 'Worth ~250 TL',
    icon: 'gift',
  },
];

// General campus facts for the AI Assistant
export const CAMPUS_INFO = {
  libraryHours: '08:00 – 23:00 (24/7 during Midterm & Final weeks)',
  cafeteriaHours: 'Breakfast 07:30–10:00 · Lunch 11:30–14:30 · Dinner 17:30–20:30',
  bakeryHours: '08:00 – 20:00 (Rescued meals released after 14:00 & 18:00)',
  shuttle: 'Campus Ring Shuttle runs every 15 min (07:45 – 22:00) from Main Gate -> Engineering -> Library -> Dorms.',
  wifi: 'Connect to eduroam using your .edu email and Student Portal password.',
  copyCenter: 'Library Floor 1 Copy Center (08:30 – 19:00) accepts GP Print Vouchers.',
};

// Initial ledger from previous days (Balance = 115 GP -> Green Builder; Today's earnings = 0/60 GP)
export const INITIAL_LEDGER = [
  { id: 'tx-seed-1', refId: 'seed-prev-1', label: 'Prior Week Verified Eco Breaks', delta: 75, isToday: false, ts: 'Yesterday' },
  { id: 'tx-seed-2', refId: 'seed-prev-2', label: 'Prior Week Book Exchange', delta: 40, isToday: false, ts: 'Yesterday' },
];
