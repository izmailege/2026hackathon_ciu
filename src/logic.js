// Pure functions: GP ledger math, floorLock, mealRouter, smartScale, countdown format, impact
import { DAILY_GP_CAP, CO2_PER_KWH, CO2_PER_KG_FOOD } from './data.js';

export function calculateGPBalance(ledger) {
  return ledger.reduce((sum, tx) => sum + tx.delta, 0);
}

export function calculateTodayEarnedGP(ledger) {
  return ledger
    .filter((tx) => tx.isToday && tx.delta > 0)
    .reduce((sum, tx) => sum + tx.delta, 0);
}

export function getTier(balance) {
  if (balance >= 300) {
    return { name: 'Campus Guardian', badgeClass: 'bg-[#166534] text-white' };
  }
  if (balance >= 100) {
    return { name: 'Green Builder', badgeClass: 'bg-[#22C55E]/20 text-[#166534]' };
  }
  return { name: 'Eco Starter', badgeClass: 'bg-amber-100 text-amber-900' };
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

export function applyLedgerTransaction(ledger, { refId, label, delta }) {
  // Prevent duplicate awards or duplicate penalties for the same action refId
  if (ledger.some((tx) => tx.refId === refId)) {
    return { ledger, appliedDelta: 0, status: 'duplicate' };
  }

  let appliedDelta = delta;
  let status = 'ok';

  // Enforce 60 GP daily cap on positive earnings
  if (delta > 0) {
    const todayEarned = calculateTodayEarnedGP(ledger);
    const remaining = Math.max(0, DAILY_GP_CAP - todayEarned);
    if (remaining === 0) {
      return { ledger, appliedDelta: 0, status: 'daily_cap' };
    }
    if (delta > remaining) {
      appliedDelta = remaining;
      status = 'capped';
    }
  }

  const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const entry = {
    id: 'tx-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    refId,
    label: status === 'capped' ? label + ' (60 GP daily cap)' : label,
    delta: appliedDelta,
    isToday: true,
    ts,
  };

  return { ledger: [entry, ...ledger], appliedDelta, status };
}

export function calcKwh(watts, hours) {
  return Number(((watts * hours) / 1000).toFixed(3));
}

export function calcFloorOccupancy(desks, floor, simulateFloor1High) {
  if (floor === 1 && simulateFloor1High) return 86;
  const floorDesks = desks.filter((d) => d.floor === floor);
  if (floorDesks.length === 0) return 0;
  const active = floorDesks.filter(
    (d) => d.status === 'occupied' || d.status === 'reserved' || d.status === 'break'
  ).length;
  return Math.round((active / floorDesks.length) * 100);
}

// Floor lock pure function: Floors 2-3 locked until Floor 1 >= 85%; 86% unlocks Floor 2 Micro-Zone A only
export function floorLock(desk, floor1Pct) {
  if (desk.floor === 1) return { unlocked: true, reason: 'Active Floor 1' };
  if (desk.floor === 2 && desk.microZone === 'A' && floor1Pct >= 85) {
    return { unlocked: true, reason: 'Floor 1 >= 85% unlocked Micro-Zone A' };
  }
  if (desk.floor === 2 && desk.microZone === 'B') {
    return { unlocked: false, reason: 'Micro-Zone B stays locked (0 W) to save energy' };
  }
  return { unlocked: false, reason: 'Locked until Floor 1 >= 85% (0 W)' };
}

// Meal router pure function: total = 2*walk + queue + eat
export function calcVenueTotalTime(venue) {
  return 2 * venue.walk + venue.queue + venue.eat;
}

export function mealRouter(venues, breakMinutes, budgetTL) {
  const eligible = [];
  const eliminated = [];

  venues.forEach((v) => {
    const totalTime = calcVenueTotalTime(v);
    const reasons = [];

    if (totalTime > breakMinutes) {
      reasons.push(
        'Total time ' +
          totalTime +
          ' min (2x' +
          v.walk +
          ' walk + ' +
          v.queue +
          ' queue + ' +
          v.eat +
          ' eat) exceeds ' +
          breakMinutes +
          ' min break'
      );
    }
    if (v.price > budgetTL) {
      reasons.push('Price ' + v.price + ' TL exceeds ' + budgetTL + ' TL budget');
    }
    if (v.isRescued && v.rescuedStock <= 0) {
      reasons.push('Rescued stock sold out');
    }

    if (reasons.length === 0) {
      eligible.push({ ...v, totalTime });
    } else {
      eliminated.push({ ...v, totalTime, reasons });
    }
  });

  return { eligible, eliminated };
}

export function calcLast3AvgLeftover(mealHistory) {
  const recent = mealHistory.slice(-3);
  if (recent.length === 0) return 0;
  return Math.round(recent.reduce((sum, m) => sum + m.leftoverPct, 0) / recent.length);
}

// Smart scale pure function: <=15% -> +10 GP; >15% -> -10 GP with recovery hint
export function evaluateSmartScale(leftoverPct) {
  if (leftoverPct <= 15) {
    return {
      isGood: true,
      delta: 10,
      message:
        'Clean plate (' +
        leftoverPct +
        '% leftover <= 15%): Earned +10 GP and prevented ~0.22 kg food waste.',
    };
  }
  return {
    isGood: false,
    delta: -10,
    message:
      'High leftover (' +
      leftoverPct +
      '% > 15%): Deducted -10 GP. Recovery Hint: Choose the 80% Smart Portion (+15 GP) or take a Full Eco Break (+15 GP) to recover immediately!',
  };
}

// Impact calculation pure function (Student monthly/daily + 1,000-student campus weekly)
export function calculateImpact(state) {
  const liveKwhSaved =
    state.energyStats.kwhSaved + (state.activeSession ? state.activeSession.estimatedSavedKwh : 0);
  const liveFoodKg = state.foodStats.foodWasteSavedKg;
  const liveCircCO2 = state.circularStats.co2Saved;

  // Student Before vs After
  const studentBeforeTL = 3200;
  const studentSavedTL = Math.round(380 + state.foodStats.tlSaved * 10 + state.circularStats.tlSaved * 0.4);
  const studentAfterTL = Math.max(0, studentBeforeTL - studentSavedTL);

  const studentBeforeMins = 26;
  const studentSavedMins = Math.round(
    12 + state.energyStats.minutesSaved * 0.4 + state.foodStats.minutesSaved * 0.35
  );
  const studentAfterMins = Math.max(4, studentBeforeMins - studentSavedMins);

  // Campus (1,000 students) Before vs After
  const campusBeforeKwh = 3900;
  const campusSavedKwh = Number((1420 + liveKwhSaved * 175).toFixed(1));
  const campusAfterKwh = Number(Math.max(0, campusBeforeKwh - campusSavedKwh).toFixed(1));

  const campusBeforeFoodKg = 1150;
  const campusSavedFoodKg = Number((410 + liveFoodKg * 150).toFixed(1));
  const campusAfterFoodKg = Number(Math.max(0, campusBeforeFoodKg - campusSavedFoodKg).toFixed(1));

  const campusBeforeCO2 = Number(
    (campusBeforeKwh * CO2_PER_KWH + campusBeforeFoodKg * CO2_PER_KG_FOOD + 280).toFixed(1)
  );
  const campusSavedCO2 = Number(
    (campusSavedKwh * CO2_PER_KWH + campusSavedFoodKg * CO2_PER_KG_FOOD + 90 + liveCircCO2 * 22).toFixed(1)
  );
  const campusAfterCO2 = Number(Math.max(0, campusBeforeCO2 - campusSavedCO2).toFixed(1));

  return {
    student: {
      beforeTL: studentBeforeTL,
      afterTL: studentAfterTL,
      savedTL: studentSavedTL,
      beforeMins: studentBeforeMins,
      afterMins: studentAfterMins,
      savedMins: studentSavedMins,
    },
    campus: {
      beforeKwh: campusBeforeKwh,
      afterKwh: campusAfterKwh,
      savedKwh: campusSavedKwh,
      beforeFoodKg: campusBeforeFoodKg,
      afterFoodKg: campusAfterFoodKg,
      savedFoodKg: campusSavedFoodKg,
      beforeCO2: campusBeforeCO2,
      afterCO2: campusAfterCO2,
      savedCO2: campusSavedCO2,
    },
  };
}
