// Central useReducer store: GP ledger, GP Rewards vouchers, floor occupancy, 2h check countdown, Food/Circular & Scenarios
import {
  DEMO_USER,
  INITIAL_DESKS,
  INITIAL_VENUES,
  INITIAL_MEAL_HISTORY,
  INITIAL_CIRCULAR_ITEMS,
  INITIAL_LEDGER,
  CHECK_COUNTDOWN_SECONDS,
  GP_REWARDS,
} from './data.js';
import {
  applyLedgerTransaction,
  calculateGPBalance,
  calcKwh,
  calcFloorOccupancy,
  floorLock,
  calcVenueTotalTime,
  evaluateSmartScale,
} from './logic.js';

function createEmptyPresenceCheck() {
  return {
    active: false,
    secondsLeft: CHECK_COUNTDOWN_SECONDS, // 120 seconds (02:00)
    cycleCount: 0,
    triggeredAt: null,
    lastOutcome: null, // null | 'confirmed' | 'break' | 'checkout' | 'timeout'
    lastMessage: null,
    notificationsLog: [],
  };
}

export function createInitialState(loggedIn = false, user = DEMO_USER) {
  return {
    loggedIn,
    user,
    activeTab: 'energy', // energy | check | food | circular | impact | rewards | guide
    activeScenario: null, // null | 'A' | 'B'
    toast: null,

    // GP Ledger (balance is always computed as sum of deltas)
    ledger: INITIAL_LEDGER.map((tx) => ({ ...tx })),
    redeemedVouchers: [],

    // Energy State
    desks: INITIAL_DESKS.map((d) => ({ ...d })),
    selectedFloor: 1,
    simulateFloor1High: false,
    energyForm: {
      type: 'PC', // PC | Standard
      mode: 'Individual', // Individual | Group
      noise: 'Normal', // Quiet | Normal
      durationHours: 2, // 0.25 | 1 | 2 | 3
      startTime: '12:00',
    },
    activeSession: null,
    energyStats: {
      kwhSaved: 0,
      kwhUsed: 0,
      minutesSaved: 0,
      rerouteNote: null,
    },

    // 2-Hour Presence Notification & 2-Minute Countdown Check Page State
    presenceCheck: createEmptyPresenceCheck(),

    // Food State
    foodInputs: {
      breakMinutes: 120,
      budgetTL: 80,
    },
    venues: INITIAL_VENUES.map((v) => ({ ...v })),
    mealHistory: INITIAL_MEAL_HISTORY.map((m) => ({ ...m })),
    nudgeAccepted: false,
    smartScalePct: 12,
    lastScaleFeedback: null,
    foodStats: {
      tlSaved: 0,
      minutesSaved: 0,
      foodWasteSavedKg: 0,
      ordersCount: 0,
    },

    // Circular State
    circularItems: INITIAL_CIRCULAR_ITEMS.map((i) => ({ ...i })),
    circularRole: 'borrower', // borrower | lender
    circularStats: {
      tlSaved: 0,
      co2Saved: 0,
      itemsCirculated: 0,
    },
  };
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function executeCheckTimeout(state) {
  const s = state.activeSession;
  const deskLabel = s ? s.deskId : 'Desk';
  const refId = 'check-timeout-' + (s ? s.id : 'none') + '-' + state.presenceCheck.cycleCount;
  const res = applyLedgerTransaction(state.ledger, {
    refId,
    label: '2h Check Expired — Auto Power Cut (' + deskLabel + ')',
    delta: -10,
  });

  const extraKwh = s ? Number(calcKwh(s.watts, 1).toFixed(3)) : 0.14;
  const logEntry = {
    id: 'chk-' + Date.now(),
    ts: nowTime(),
    channel: 'Auto-Cutoff',
    deskId: deskLabel,
    status: 'timeout',
    summary: '02:00 expired -> Power forced OFF (0W), desk released (-10 GP).',
  };

  return {
    ...state,
    ledger: res.ledger,
    desks: s
      ? state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'available' } : d))
      : state.desks,
    activeSession: null,
    energyStats: {
      ...state.energyStats,
      kwhSaved: Number((state.energyStats.kwhSaved + extraKwh).toFixed(3)),
    },
    presenceCheck: {
      ...state.presenceCheck,
      active: false,
      secondsLeft: 0,
      lastOutcome: 'timeout',
      lastMessage:
        'No response within 02:00. ' +
        deskLabel +
        ' power was automatically cut to 0W and released (-10 GP). Recovery hint: Use Eco Break (+15 GP) or 80% Portion (+15 GP) to earn it back.',
      notificationsLog: [logEntry, ...state.presenceCheck.notificationsLog].slice(0, 8),
    },
    toast: {
      type: 'error',
      text: '02:00 timer expired! ' + deskLabel + ' power cut to 0W & released (-10 GP).',
    },
  };
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        loggedIn: true,
        user: action.user,
        toast: { type: 'success', text: 'Signed in as ' + action.user.name + ' (' + action.user.department + ')' },
      };

    case 'LOGOUT':
      return { ...state, loggedIn: false };

    case 'SET_TAB':
      return { ...state, activeTab: action.tab };

    case 'CLEAR_TOAST':
      return { ...state, toast: null };

    case 'RESET_DEMO':
      return {
        ...createInitialState(true, state.user),
        toast: { type: 'info', text: 'Demo reset to initial seed state.' },
      };

    // ---- GP REWARDS / SPEND GP ACTIONS ----
    case 'REDEEM_REWARD': {
      const reward = GP_REWARDS.find((r) => r.id === action.rewardId);
      if (!reward) return state;
      const currentBalance = calculateGPBalance(state.ledger);
      if (currentBalance < reward.cost) {
        return {
          ...state,
          toast: {
            type: 'error',
            text: 'Not enough GP (' + currentBalance + '/' + reward.cost + ' GP). Earn more via Eco Breaks, Food, or Circular!',
          },
        };
      }

      const code = 'INC-' + Math.floor(1000 + Math.random() * 8999);
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'redeem-' + reward.id + '-' + Date.now() + '-' + code,
        label: 'Redeemed: ' + reward.title,
        delta: -reward.cost,
      });

      const voucher = {
        id: 'vch-' + Date.now(),
        code,
        rewardId: reward.id,
        title: reward.title,
        category: reward.category,
        location: reward.location,
        cost: reward.cost,
        redeemedAt: nowTime(),
        used: false,
      };

      return {
        ...state,
        ledger: res.ledger,
        redeemedVouchers: [voucher, ...state.redeemedVouchers],
        toast: {
          type: 'success',
          text: 'Redeemed ' + reward.title + ' (-' + reward.cost + ' GP)! QR Voucher ' + code + ' ready.',
        },
      };
    }

    case 'MARK_VOUCHER_USED': {
      return {
        ...state,
        redeemedVouchers: state.redeemedVouchers.map((v) =>
          v.id === action.voucherId ? { ...v, used: true } : v
        ),
        toast: { type: 'info', text: 'QR Voucher scanned & marked as used at campus kiosk.' },
      };
    }

    // ---- ENERGY ACTIONS ----
    case 'SET_FLOOR':
      return { ...state, selectedFloor: action.floor };

    case 'TOGGLE_FLOOR1_86': {
      const next = !state.simulateFloor1High;
      return {
        ...state,
        simulateFloor1High: next,
        selectedFloor: next ? 2 : 1,
        toast: {
          type: 'info',
          text: next
            ? 'Floor 1 at 86% (>=85%) -> Floor 2 Micro-Zone A unlocked! Floor 2B & Floor 3 remain locked.'
            : 'Floor 1 below 85% -> Floors 2 & 3 locked (0 W).',
        },
      };
    }

    case 'UPDATE_ENERGY_FORM':
      return {
        ...state,
        energyForm: { ...state.energyForm, ...action.patch },
      };

    case 'BOOK_DESK': {
      const f1Pct = calcFloorOccupancy(state.desks, 1, state.simulateFloor1High);
      const { type, mode, noise, durationHours, startTime } = state.energyForm;

      let effectiveType = type;
      let rerouteNote = null;

      if (action.rerouteToStandard) {
        effectiveType = 'Standard';
        const pcKwh = calcKwh(140, durationHours);
        const stdKwh = calcKwh(35, durationHours);
        const deltaKwh = Number((pcKwh - stdKwh).toFixed(3));
        rerouteNote =
          'PC booking (140W, ' +
          pcKwh +
          ' kWh) is inefficient for ' +
          Math.round(durationHours * 60) +
          ' min. Rerouted to Standard Desk (35W, ' +
          stdKwh +
          ' kWh) -> Energy delta: -105W (-' +
          deltaKwh +
          ' kWh).';
      }

      const unlockedAvail = state.desks.filter(
        (d) => d.status === 'available' && floorLock(d, f1Pct).unlocked
      );

      let chosen = null;
      if (action.preferredDeskId) {
        chosen = unlockedAvail.find((d) => d.id === action.preferredDeskId) || null;
      }
      if (!chosen) {
        chosen =
          unlockedAvail.find((d) => d.type === effectiveType && d.mode === mode && d.noise === noise) ||
          unlockedAvail.find((d) => d.type === effectiveType && d.mode === mode) ||
          unlockedAvail.find((d) => d.type === effectiveType) ||
          unlockedAvail[0];
      }

      if (!chosen) {
        return {
          ...state,
          toast: { type: 'error', text: 'No unlocked desks available. Toggle Floor 1 at 86% to open Floor 2A.' },
        };
      }

      const isGroup = chosen.mode === 'Group' || mode === 'Group';
      const usedKwh = calcKwh(chosen.watts, durationHours);
      const savedKwh =
        chosen.type === 'PC' && durationHours === 2
          ? 1.8
          : Number(Math.max(0.15, calcKwh(900 + chosen.watts, durationHours) - usedKwh).toFixed(2));

      const members = isGroup
        ? [
            { id: 'm1', name: state.user.name, checkedIn: false },
            { id: 'm2', name: 'Deniz Kaya', checkedIn: false },
            { id: 'm3', name: 'Sara Demir', checkedIn: false },
          ]
        : [{ id: 'm1', name: state.user.name, checkedIn: false }];

      const cleanedDesks = state.activeSession
        ? state.desks.map((d) => (d.id === state.activeSession.deskId ? { ...d, status: 'available' } : d))
        : state.desks;

      const session = {
        id: 'SES-' + Date.now().toString().slice(-4),
        deskId: chosen.id,
        zone: chosen.zone,
        type: chosen.type,
        mode: isGroup ? 'Group' : 'Individual',
        noise: chosen.noise,
        watts: chosen.watts,
        durationHours,
        startTime,
        status: 'reserved',
        powerOn: false,
        estimatedUsedKwh: usedKwh,
        estimatedSavedKwh: savedKwh,
        members,
      };

      return {
        ...state,
        selectedFloor: chosen.floor,
        energyForm: { ...state.energyForm, type: chosen.type },
        desks: cleanedDesks.map((d) => (d.id === chosen.id ? { ...d, status: 'reserved' } : d)),
        activeSession: session,
        presenceCheck: { ...state.presenceCheck, active: false, secondsLeft: CHECK_COUNTDOWN_SECONDS },
        energyStats: {
          ...state.energyStats,
          minutesSaved: state.energyStats.minutesSaved + 8,
          rerouteNote,
        },
        toast: {
          type: 'success',
          text: 'Reserved ' + chosen.id + ' (' + chosen.type + '). Power stays OFF until QR Check-In.',
        },
      };
    }

    case 'QR_CHECK_IN': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const members = s.members.map((m, idx) => (idx === 0 ? { ...m, checkedIn: true } : m));
      return {
        ...state,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'occupied' } : d)),
        activeSession: { ...s, status: 'active', powerOn: true, members },
        toast: { type: 'success', text: 'QR Check-In verified! ' + s.deskId + ' power ON (' + s.watts + ' W).' },
      };
    }

    case 'GROUP_MEMBER_TOGGLE': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const members = s.members.map((m) =>
        m.id === action.memberId ? { ...m, checkedIn: !m.checkedIn } : m
      );
      const count = members.filter((m) => m.checkedIn).length;
      const powerOn = count > 0;
      return {
        ...state,
        desks: state.desks.map((d) =>
          d.id === s.deskId ? { ...d, status: powerOn ? 'occupied' : 'reserved' } : d
        ),
        activeSession: {
          ...s,
          status: powerOn ? 'active' : 'reserved',
          powerOn,
          members,
        },
        toast: {
          type: 'info',
          text: powerOn
            ? 'Group check-in: ' + count + '/' + members.length + ' present. Table power ON (' + s.watts + ' W).'
            : '0 members checked in -> Group table power automatically switched OFF (0 W).',
        },
      };
    }

    case 'START_BREAK': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const isFull = action.kind === 'eco';
      const delta = isFull ? 15 : 5;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'break-' + action.kind + '-' + s.id,
        label: (isFull ? 'Full Eco Break' : 'Quick Break') + ' (' + s.deskId + ')',
        delta,
      });
      const extraKwh = isFull ? 0.14 : 0.05;
      let msg = (isFull ? 'Full Eco Break' : 'Quick Break') + ' started! Power OFF';
      if (res.appliedDelta > 0) msg += ' (+' + res.appliedDelta + ' GP).';
      else if (res.status === 'duplicate') msg += ' (GP already awarded for this break type).';
      else if (res.status === 'daily_cap') msg += ' (Daily 60 GP cap reached).';

      return {
        ...state,
        ledger: res.ledger,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'break' } : d)),
        activeSession: { ...s, status: isFull ? 'eco_break' : 'quick_break', powerOn: false },
        presenceCheck: state.presenceCheck.active
          ? {
              ...state.presenceCheck,
              active: false,
              secondsLeft: CHECK_COUNTDOWN_SECONDS,
              lastOutcome: 'break',
              lastMessage: msg,
            }
          : state.presenceCheck,
        energyStats: {
          ...state.energyStats,
          kwhSaved: Number((state.energyStats.kwhSaved + extraKwh).toFixed(3)),
        },
        toast: { type: 'success', text: msg },
      };
    }

    case 'END_BREAK': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      return {
        ...state,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'occupied' } : d)),
        activeSession: { ...s, status: 'active', powerOn: true },
        toast: { type: 'success', text: 'Break ended! ' + s.deskId + ' power restored (' + s.watts + ' W).' },
      };
    }

    case 'SIMULATE_OVERTIME': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'overtime-' + s.id,
        label: 'Overtime Without Renewal (' + s.deskId + ')',
        delta: -10,
      });
      return {
        ...state,
        ledger: res.ledger,
        toast: {
          type: 'error',
          text:
            res.status === 'duplicate'
              ? 'Overtime penalty already applied to this session.'
              : 'Overtime simulated: -10 GP deducted. Use Check Out or Full Eco Break to earn GP back.',
        },
      };
    }

    case 'SIMULATE_NOSHOW': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'noshow-' + s.id,
        label: 'Missed QR Check-In No-Show (' + s.deskId + ')',
        delta: -5,
      });
      return {
        ...state,
        ledger: res.ledger,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'available' } : d)),
        activeSession: null,
        presenceCheck: { ...state.presenceCheck, active: false, secondsLeft: CHECK_COUNTDOWN_SECONDS },
        toast: { type: 'error', text: 'No-show recorded (-5 GP). ' + s.deskId + ' released with 0 W wasted.' },
      };
    }

    case 'CHECK_OUT': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'checkout-' + s.id,
        label: 'Verified QR Check-Out (' + s.deskId + ')',
        delta: 10,
      });
      const logEntry = state.presenceCheck.active
        ? [
            {
              id: 'chk-' + Date.now(),
              ts: nowTime(),
              channel: 'Student Reply',
              deskId: s.deskId,
              status: 'checkout',
              summary: 'Confirmed finished studying -> Power OFF & desk released.',
            },
            ...state.presenceCheck.notificationsLog,
          ].slice(0, 8)
        : state.presenceCheck.notificationsLog;

      return {
        ...state,
        ledger: res.ledger,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'available' } : d)),
        activeSession: null,
        presenceCheck: {
          ...state.presenceCheck,
          active: false,
          secondsLeft: CHECK_COUNTDOWN_SECONDS,
          lastOutcome: state.presenceCheck.active ? 'checkout' : state.presenceCheck.lastOutcome,
          lastMessage: state.presenceCheck.active
            ? 'Session closed cleanly via Check page. ' + s.deskId + ' power OFF (0W).'
            : state.presenceCheck.lastMessage,
          notificationsLog: logEntry,
        },
        energyStats: {
          ...state.energyStats,
          kwhUsed: Number((state.energyStats.kwhUsed + s.estimatedUsedKwh).toFixed(3)),
          kwhSaved: Number((state.energyStats.kwhSaved + s.estimatedSavedKwh).toFixed(3)),
        },
        toast: {
          type: 'success',
          text:
            'Checked out of ' +
            s.deskId +
            '! Power OFF, ~' +
            s.estimatedSavedKwh +
            ' kWh saved' +
            (res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP).' : '.'),
        },
      };
    }

    case 'CLEAR_DESK_FAILSAFE': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      return {
        ...state,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'available' } : d)),
        activeSession: null,
        presenceCheck: { ...state.presenceCheck, active: false, secondsLeft: CHECK_COUNTDOWN_SECONDS },
        toast: { type: 'info', text: 'Clear Desk failsafe executed on ' + s.deskId + '. Power forced OFF (0 W).' },
      };
    }

    // ---- 2-HOUR PRESENCE CHECK & 2-MINUTE COUNTDOWN ACTIONS ----
    case 'TRIGGER_2H_CHECK': {
      let session = state.activeSession;
      let desks = state.desks;

      if (!session) {
        const pcDesk = desks.find((d) => d.id === 'F1-PC-01') || desks.find((d) => d.status === 'available');
        if (!pcDesk) return state;
        session = {
          id: 'SES-2H-' + Date.now().toString().slice(-3),
          deskId: pcDesk.id,
          zone: pcDesk.zone,
          type: pcDesk.type,
          mode: 'Individual',
          noise: pcDesk.noise,
          watts: pcDesk.watts,
          durationHours: 2,
          startTime: '12:00',
          status: 'active',
          powerOn: true,
          estimatedUsedKwh: calcKwh(pcDesk.watts, 2),
          estimatedSavedKwh: 1.8,
          members: [{ id: 'm1', name: state.user.name, checkedIn: true }],
        };
        desks = desks.map((d) => (d.id === pcDesk.id ? { ...d, status: 'occupied' } : d));
      } else if (session.status !== 'active') {
        session = {
          ...session,
          status: 'active',
          powerOn: true,
          members: session.members.map((m, idx) => (idx === 0 ? { ...m, checkedIn: true } : m)),
        };
        desks = desks.map((d) => (d.id === session.deskId ? { ...d, status: 'occupied' } : d));
      }

      const nextCycle = state.presenceCheck.cycleCount + 1;
      const logEntry = {
        id: 'chk-' + Date.now(),
        ts: nowTime(),
        channel: 'Push + Student Mail',
        deskId: session.deskId,
        status: 'sent',
        summary: '2-Hour check #' + nextCycle + ' sent (02:00 countdown started).',
      };

      return {
        ...state,
        desks,
        activeSession: session,
        activeTab: action.openCheckPage ? 'check' : state.activeTab,
        presenceCheck: {
          ...state.presenceCheck,
          active: true,
          secondsLeft: CHECK_COUNTDOWN_SECONDS,
          cycleCount: nextCycle,
          triggeredAt: nowTime(),
          lastOutcome: null,
          lastMessage: null,
          notificationsLog: [logEntry, ...state.presenceCheck.notificationsLog].slice(0, 8),
        },
        toast: {
          type: 'info',
          text: '2-Hour Notification sent for ' + session.deskId + '! Respond within 02:00 to keep power ON.',
        },
      };
    }

    case 'TICK_CHECK_TIMER': {
      if (!state.presenceCheck.active) return state;
      if (state.presenceCheck.secondsLeft <= 1) {
        return executeCheckTimeout(state);
      }
      return {
        ...state,
        presenceCheck: {
          ...state.presenceCheck,
          secondsLeft: state.presenceCheck.secondsLeft - 1,
        },
      };
    }

    case 'CHECK_CONFIRM_STUDYING': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'check-confirm-' + s.id + '-' + state.presenceCheck.cycleCount,
        label: '2-Hour Presence Confirmed (' + s.deskId + ')',
        delta: 5,
      });
      const logEntry = {
        id: 'chk-' + Date.now(),
        ts: nowTime(),
        channel: 'Student Reply',
        deskId: s.deskId,
        status: 'confirmed',
        summary: 'Confirmed still studying -> Power stays ON, next check in 2 hours.',
      };

      return {
        ...state,
        ledger: res.ledger,
        presenceCheck: {
          ...state.presenceCheck,
          active: false,
          secondsLeft: CHECK_COUNTDOWN_SECONDS,
          lastOutcome: 'confirmed',
          lastMessage:
            'Presence confirmed for ' +
            s.deskId +
            '! Power remains ON (' +
            s.watts +
            'W) and the next automatic check is scheduled in 2 hours' +
            (res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP).' : '.'),
          notificationsLog: [logEntry, ...state.presenceCheck.notificationsLog].slice(0, 8),
        },
        toast: {
          type: 'success',
          text:
            'Confirmed! ' +
            s.deskId +
            ' stays active for the next 2 hours' +
            (res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP).' : '.'),
        },
      };
    }

    case 'CHECK_TAKE_BREAK': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const isFull = action.kind === 'eco';
      const delta = isFull ? 15 : 5;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'break-' + action.kind + '-' + s.id,
        label: (isFull ? 'Full Eco Break' : 'Quick Break') + ' via 2h Check (' + s.deskId + ')',
        delta,
      });
      const extraKwh = isFull ? 0.14 : 0.05;
      const logEntry = {
        id: 'chk-' + Date.now(),
        ts: nowTime(),
        channel: 'Student Reply',
        deskId: s.deskId,
        status: 'break',
        summary: (isFull ? '45m Eco Break' : '15m Quick Break') + ' selected -> Power suspended (0W).',
      };

      return {
        ...state,
        ledger: res.ledger,
        desks: state.desks.map((d) => (d.id === s.deskId ? { ...d, status: 'break' } : d)),
        activeSession: { ...s, status: isFull ? 'eco_break' : 'quick_break', powerOn: false },
        energyStats: {
          ...state.energyStats,
          kwhSaved: Number((state.energyStats.kwhSaved + extraKwh).toFixed(3)),
        },
        presenceCheck: {
          ...state.presenceCheck,
          active: false,
          secondsLeft: CHECK_COUNTDOWN_SECONDS,
          lastOutcome: 'break',
          lastMessage:
            (isFull ? 'Full Eco Break (45m)' : 'Quick Break (15m)') +
            ' started! ' +
            s.deskId +
            ' power suspended to 0W while holding your seat' +
            (res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP).' : '.'),
          notificationsLog: [logEntry, ...state.presenceCheck.notificationsLog].slice(0, 8),
        },
        toast: {
          type: 'success',
          text:
            'Break started via Check page! Desk power OFF (0W)' +
            (res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP).' : '.'),
        },
      };
    }

    case 'CHECK_FORCE_TIMEOUT':
      if (!state.presenceCheck.active) return state;
      return executeCheckTimeout(state);

    // ---- FOOD ACTIONS ----
    case 'UPDATE_FOOD_INPUTS':
      return { ...state, foodInputs: { ...state.foodInputs, ...action.patch } };

    case 'ORDER_VENUE': {
      const venue = state.venues.find((v) => v.id === action.venueId);
      if (!venue) return state;
      const tlSaved = Math.max(0, venue.normalPrice - venue.price);
      const minsSaved = Math.max(4, 28 - calcVenueTotalTime(venue));
      let nextLedger = state.ledger;
      let gpNote = '';
      if (venue.isRescued) {
        const res = applyLedgerTransaction(state.ledger, {
          refId: 'rescue-' + venue.id + '-' + (state.foodStats.ordersCount + 1),
          label: 'Rescued Food: ' + venue.item,
          delta: 10,
        });
        nextLedger = res.ledger;
        gpNote = res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP)' : ' (60 GP cap)';
      }

      return {
        ...state,
        ledger: nextLedger,
        venues: state.venues.map((v) =>
          v.id === venue.id && v.isRescued ? { ...v, rescuedStock: Math.max(0, v.rescuedStock - 1) } : v
        ),
        foodStats: {
          tlSaved: state.foodStats.tlSaved + tlSaved,
          minutesSaved: state.foodStats.minutesSaved + minsSaved,
          foodWasteSavedKg: Number((state.foodStats.foodWasteSavedKg + venue.foodWasteSavedKg).toFixed(2)),
          ordersCount: state.foodStats.ordersCount + 1,
        },
        toast: {
          type: 'success',
          text:
            'Ordered ' +
            venue.item +
            ' (' +
            venue.price +
            ' TL, ' +
            calcVenueTotalTime(venue) +
            ' min)' +
            gpNote +
            '.',
        },
      };
    }

    case 'ACCEPT_PORTION_NUDGE': {
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'nudge-80-today',
        label: '80% Smart Portion Nudge Accepted',
        delta: 15,
      });
      return {
        ...state,
        ledger: res.ledger,
        nudgeAccepted: true,
        foodStats: {
          ...state.foodStats,
          tlSaved: state.foodStats.tlSaved + 12,
          foodWasteSavedKg: Number((state.foodStats.foodWasteSavedKg + 0.18).toFixed(2)),
        },
        toast: {
          type: 'success',
          text:
            res.appliedDelta > 0
              ? '80% portion selected! Earned +' + res.appliedDelta + ' GP.'
              : '80% portion selected (already awarded or daily 60 GP cap reached).',
        },
      };
    }

    case 'SET_SMART_SCALE':
      return { ...state, smartScalePct: action.pct };

    case 'LOG_SMART_SCALE': {
      const evaluation = evaluateSmartScale(state.smartScalePct);
      const mealIndex = state.mealHistory.length + 1;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'scale-meal-' + mealIndex,
        label: 'Smart Scale (' + state.smartScalePct + '% leftover)',
        delta: evaluation.delta,
      });

      const newMeal = {
        id: 'm-' + mealIndex,
        label: 'Today Meal #' + (mealIndex - 3) + ' (' + (state.nudgeAccepted ? '80%' : '100%') + ')',
        leftoverPct: state.smartScalePct,
        portion: state.nudgeAccepted ? '80%' : '100%',
      };

      return {
        ...state,
        ledger: res.ledger,
        mealHistory: [...state.mealHistory, newMeal],
        lastScaleFeedback: evaluation,
        foodStats: {
          ...state.foodStats,
          foodWasteSavedKg: evaluation.isGood
            ? Number((state.foodStats.foodWasteSavedKg + 0.22).toFixed(2))
            : state.foodStats.foodWasteSavedKg,
        },
        toast: { type: evaluation.isGood ? 'success' : 'error', text: evaluation.message },
      };
    }

    // ---- CIRCULAR ACTIONS ----
    case 'SET_CIRCULAR_ROLE':
      return { ...state, circularRole: action.role };

    case 'CIRCULAR_PICKUP': {
      const item = state.circularItems.find((i) => i.id === action.itemId);
      if (!item || item.status !== 'available') return state;
      const award = state.circularRole === 'lender' ? item.lenderGP : item.borrowerGP;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'circ-pickup-' + item.id + '-' + state.circularRole,
        label: 'Circular Pick Up (QR): ' + item.title,
        delta: award,
      });

      return {
        ...state,
        ledger: res.ledger,
        circularItems: state.circularItems.map((i) =>
          i.id === item.id ? { ...i, status: 'borrowed' } : i
        ),
        circularStats: {
          tlSaved: state.circularStats.tlSaved + item.savedTL,
          co2Saved: Number((state.circularStats.co2Saved + item.savedCO2).toFixed(2)),
          itemsCirculated: state.circularStats.itemsCirculated + 1,
        },
        toast: {
          type: 'success',
          text:
            'QR Pick Up verified: ' +
            item.title +
            ' (Saved ' +
            item.savedTL +
            ' TL, ' +
            item.savedCO2 +
            ' kg CO2' +
            (res.appliedDelta > 0 ? ', +' + res.appliedDelta + ' GP' : '') +
            ').',
        },
      };
    }

    case 'CIRCULAR_RETURN': {
      const item = state.circularItems.find((i) => i.id === action.itemId);
      if (!item || item.status !== 'borrowed') return state;
      const res = applyLedgerTransaction(state.ledger, {
        refId: 'circ-return-' + item.id,
        label: 'Circular Return (QR): ' + item.title,
        delta: 5,
      });

      return {
        ...state,
        ledger: res.ledger,
        circularItems: state.circularItems.map((i) =>
          i.id === item.id ? { ...i, status: 'returned' } : i
        ),
        toast: {
          type: 'success',
          text:
            'QR Return verified: ' +
            item.title +
            (res.appliedDelta > 0 ? ' (+' + res.appliedDelta + ' GP).' : '.'),
        },
      };
    }

    // ---- SCENARIO A & B ----
    case 'APPLY_SCENARIO_A': {
      const base = createInitialState(true, state.user);
      const pcDesk = base.desks.find((d) => d.id === 'F1-PC-01');
      const sessionA = {
        id: 'SES-SCENA',
        deskId: pcDesk.id,
        zone: pcDesk.zone,
        type: 'PC',
        mode: 'Individual',
        noise: 'Normal',
        watts: pcDesk.watts,
        durationHours: 2,
        startTime: '12:00',
        status: 'reserved',
        powerOn: false,
        estimatedUsedKwh: calcKwh(pcDesk.watts, 2),
        estimatedSavedKwh: 1.8,
        members: [{ id: 'm1', name: state.user.name, checkedIn: false }],
      };

      return {
        ...base,
        activeTab: action.targetTab || state.activeTab,
        activeScenario: 'A',
        energyForm: { type: 'PC', mode: 'Individual', noise: 'Normal', durationHours: 2, startTime: '12:00' },
        desks: base.desks.map((d) => (d.id === pcDesk.id ? { ...d, status: 'reserved' } : d)),
        activeSession: sessionA,
        foodInputs: { breakMinutes: 120, budgetTL: 80 },
        toast: {
          type: 'success',
          text: 'Scenario A (120 min, 80 TL): Main Cafeteria (28m, 65 TL), 80% Nudge, Floor 1 PC (~1.8 kWh saved), Calculator match!',
        },
      };
    }

    case 'APPLY_SCENARIO_B': {
      const base = createInitialState(true, state.user);
      const stdDesk = base.desks.find((d) => d.id === 'F1-STD-01');
      const pcKwh15 = calcKwh(140, 0.25);
      const stdKwh15 = calcKwh(35, 0.25);
      const deltaKwh = Number((pcKwh15 - stdKwh15).toFixed(3));
      const sessionB = {
        id: 'SES-SCENB',
        deskId: stdDesk.id,
        zone: stdDesk.zone,
        type: 'Standard',
        mode: 'Individual',
        noise: 'Quiet',
        watts: stdDesk.watts,
        durationHours: 0.25,
        startTime: '12:00',
        status: 'reserved',
        powerOn: false,
        estimatedUsedKwh: stdKwh15,
        estimatedSavedKwh: Number((0.45 + deltaKwh).toFixed(3)),
        members: [{ id: 'm1', name: state.user.name, checkedIn: false }],
      };

      return {
        ...base,
        activeTab: action.targetTab || state.activeTab,
        activeScenario: 'B',
        energyForm: { type: 'Standard', mode: 'Individual', noise: 'Quiet', durationHours: 0.25, startTime: '12:00' },
        desks: base.desks.map((d) => (d.id === stdDesk.id ? { ...d, status: 'reserved' } : d)),
        activeSession: sessionB,
        energyStats: {
          ...base.energyStats,
          rerouteNote:
            '15-min constraint: PC workstation (140W, ' +
            pcKwh15 +
            ' kWh + boot overhead) is inefficient. Auto-rerouted to Standard Desk ' +
            stdDesk.id +
            ' (35W, ' +
            stdKwh15 +
            ' kWh) -> Energy delta: -105W (-' +
            deltaKwh +
            ' kWh).',
        },
        foodInputs: { breakMinutes: 15, budgetTL: 80 },
        toast: {
          type: 'info',
          text: 'Scenario B (15 min): Main Cafeteria eliminated (28m > 15m), Rescued Sandwich (55 TL, 7m) + Standard Desk reroute!',
        },
      };
    }

    default:
      return state;
  }
}
