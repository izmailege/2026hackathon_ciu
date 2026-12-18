// Pure functions: GP ledger math, floorLock, mealRouter, smartScale, academic profile, AI compatibility & chatbot
import {
  DAILY_GP_CAP,
  CO2_PER_KWH,
  CO2_PER_KG_FOOD,
  CURRENT_ACADEMIC_YEAR,
  CURRICULUM_BY_DEPT,
  GP_REWARDS,
  CAMPUS_INFO,
} from './data.js';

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

// ---- STUDENT ID -> CLASS YEAR & CURRICULUM PARSER ----
export function parseStudentAcademicProfile(user) {
  const rawId = String(user?.studentId || '20230418').trim();
  const yearMatch = rawId.match(/^(20[1-2][0-9])/);
  const entryYear = yearMatch ? Number(yearMatch[1]) : 2023;
  // In Fall 2026: 2026 entry = 1st year, 2025 = 2nd, 2024 = 3rd, 2023 = 4th
  const rawYear = CURRENT_ACADEMIC_YEAR - entryYear + 1;
  const yearNumber = Math.min(4, Math.max(1, rawYear));
  const isExtended = rawYear > 4;

  const ordinals = { 1: '1st Year', 2: '2nd Year', 3: '3rd Year', 4: '4th Year' };
  const yearLabelEn = isExtended ? '4th Year+ (Senior)' : ordinals[yearNumber];
  const yearLabelTr = isExtended ? '4+ (Son Sınıf)' : yearNumber + '. Sınıf';

  const department = user?.department || 'Software Engineering';
  const deptCurriculum = CURRICULUM_BY_DEPT[department] || CURRICULUM_BY_DEPT['Software Engineering'];
  const courses = deptCurriculum[yearNumber] || deptCurriculum[1];

  return {
    studentId: rawId,
    entryYear,
    yearNumber,
    yearLabelEn,
    yearLabelTr,
    department,
    courses,
  };
}

// ---- CIRCULAR BOOK / GEAR COURSE COMPATIBILITY ENGINE ----
export function evaluateCircularCompatibility(item, user) {
  const profile = parseStudentAcademicProfile(user);
  const targetYears = item.targetYears || [1, 2, 3, 4];
  const targetDepts = item.targetDepts || ['All'];

  const deptMatches =
    targetDepts.includes('All') || targetDepts.includes(profile.department);
  const exactYearMatch = targetYears.includes(profile.yearNumber);
  const minYearDiff = Math.min(
    ...targetYears.map((y) => Math.abs(y - profile.yearNumber))
  );

  let score = 50;
  let reasonTr = '';
  let reasonEn = '';

  if (item.category === 'book') {
    if (exactYearMatch && deptMatches) {
      score = 96;
      reasonTr =
        profile.yearLabelTr +
        ' (' +
        profile.department +
        ') müfredatındaki ' +
        item.courseCode +
        ' dersiyle birebir uyumlu.';
      reasonEn =
        'Direct match for ' +
        profile.yearLabelEn +
        ' ' +
        profile.department +
        ' (' +
        item.courseCode +
        ').';
    } else if (minYearDiff === 1 && deptMatches) {
      const isNext = Math.min(...targetYears) > profile.yearNumber;
      score = 74;
      reasonTr = isNext
        ? 'Gelecek yıl alacağın ' + item.courseCode + ' dersi için ön hazırlık kaynağı.'
        : 'Bir önceki sınıftaki ' + item.courseCode + ' dersi için tekrar ve referans kitabı.';
      reasonEn = isNext
        ? 'Good head-start for next year (' + item.courseCode + ').'
        : 'Useful reference from last year (' + item.courseCode + ').';
    } else if (exactYearMatch && !deptMatches) {
      score = 62;
      reasonTr =
        profile.yearLabelTr +
        ' düzeyinde ama ağırlıklı olarak ' +
        targetDepts[0] +
        ' bölümüne yönelik (' +
        item.courseCode +
        ').';
      reasonEn =
        'Matches your class year, though primarily targeted at ' +
        targetDepts[0] +
        ' (' +
        item.courseCode +
        ').';
    } else if (deptMatches) {
      score = 45;
      reasonTr =
        'Bölümünle ilgili ama ' +
        targetYears.join('.–') +
        '. sınıf dersi (' +
        item.courseCode +
        '); şu anki derslerin için öncelikli değil.';
      reasonEn =
        'Same department, but aimed at Year ' +
        targetYears.join('/') +
        ' (' +
        item.courseCode +
        ').';
    } else {
      score = 24;
      reasonTr =
        'Farklı bölüm ve sınıf (' +
        targetDepts[0] +
        ', ' +
        targetYears.join('.–') +
        '. sınıf); mevcut derslerinle doğrudan ilişkili değil.';
      reasonEn =
        'Different department & year (' +
        targetDepts[0] +
        ', Year ' +
        targetYears.join('/') +
        '); low relevance to your current courses.';
    }
  } else {
    // Study gear (calculator, charger, lamp)
    if (deptMatches && item.category === 'calculator') {
      score = 92;
      reasonTr =
        profile.department +
        ' sınav ve mühendislik derslerinde (' +
        profile.yearLabelTr +
        ') yüksek fayda sağlar.';
      reasonEn =
        'Highly useful for ' +
        profile.department +
        ' exams and problem sets in ' +
        profile.yearLabelEn +
        '.';
    } else if (deptMatches && item.category === 'lamp' && profile.department === 'Architecture') {
      score = 94;
      reasonTr = 'Mimarlık stüdyo ve geç saat çizim çalışmaları için çok uyumlu.';
      reasonEn = 'Ideal for Architecture studio drafting and late-night desk work.';
    } else if (deptMatches) {
      score = 86;
      reasonTr =
        profile.yearLabelTr +
        ' günlük kütüphane ve laboratuvar çalışmalarında doğrudan kullanılabilir.';
      reasonEn =
        'Everyday study essential compatible with all ' + profile.yearLabelEn + ' lab & library work.';
    } else {
      score = 68;
      reasonTr = 'Genel kampüs ve yurt kullanımı için uygun yardımcı ekipman.';
      reasonEn = 'Useful general campus and dorm study equipment.';
    }
  }

  let level = 'Low Match';
  let levelTr = 'Düşük Uyum';
  let badgeClass = 'bg-slate-100 text-slate-600 border-slate-200';
  let barClass = 'bg-slate-400';

  if (score >= 85) {
    level = 'High Match';
    levelTr = 'Yüksek Uyum';
    badgeClass = 'bg-[#22C55E]/15 text-[#166534] border-[#22C55E]/40';
    barClass = 'bg-[#22C55E]';
  } else if (score >= 60) {
    level = 'Medium Match';
    levelTr = 'Orta Uyum';
    badgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
    barClass = 'bg-[#F59E0B]';
  }

  return {
    score,
    level,
    levelTr,
    badgeClass,
    barClass,
    matchedCourse: item.courseCode,
    reasonTr,
    reasonEn,
    profile,
  };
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

// ---- LIVE STATE-AWARE AI CAMPUS ASSISTANT ----
function detectTurkish(text) {
  const lower = text.toLowerCase();
  if (/[çğıöşü]/.test(lower)) return true;
  const trWords = [
    'sinif', 'kacinci', 'numara', 'kitap', 'ders', 'uyum', 'doluluk', 'kutuphane',
    'masa', 'bos', 'kat', 'yemek', 'sira', 'harca', 'odul', 'puan', 'okul',
    'kampus', 'saat', 'nerede', 'nasil', 'merhaba', 'selam', 'yardim', 'mola', 'servis',
  ];
  return trWords.some((w) => lower.includes(w));
}

export function generateChatbotReply(rawQuery, state) {
  const query = (rawQuery || '').trim();
  const q = query.toLowerCase();
  const isTr = false; // Always respond in English

  const profile = parseStudentAcademicProfile(state.user);
  const gpBalance = calculateGPBalance(state.ledger);
  const todayGP = calculateTodayEarnedGP(state.ledger);
  const tier = getTier(gpBalance);

  const f1Pct = calcFloorOccupancy(state.desks, 1, state.simulateFloor1High);
  const f2Pct = calcFloorOccupancy(state.desks, 2, false);
  const f2Unlocked = f1Pct >= 85;
  const unlockedAvailable = state.desks.filter(
    (d) => d.status === 'available' && floorLock(d, f1Pct).unlocked
  );
  const availPc = unlockedAvailable.filter((d) => d.type === 'PC').length;
  const availStd = unlockedAvailable.filter((d) => d.type === 'Standard').length;

  const rankedItems = state.circularItems
    .map((item) => ({
      item,
      compat: evaluateCircularCompatibility(item, state.user),
    }))
    .sort((a, b) => b.compat.score - a.compat.score);

  // 1. Specific circular item inquiry (e.g., "Calculus", "Clean Code", "Data Structures", "Calculator", "Circuits")
  const matchedSpecific = rankedItems.find(({ item }) => {
    const titleLower = item.title.toLowerCase();
    return (
      (q.includes('calculus') && titleLower.includes('calculus')) ||
      ((q.includes('clean code') || q.includes('architecture')) && titleLower.includes('clean code')) ||
      ((q.includes('data structure') || q.includes('algorithm')) && titleLower.includes('data structures')) ||
      ((q.includes('circuit') || q.includes('devre')) && titleLower.includes('circuit')) ||
      ((q.includes('casio') || q.includes('calculator') || q.includes('hesap makinesi')) && item.category === 'calculator') ||
      ((q.includes('charger') || q.includes('şarj') || q.includes('sarj')) && item.category === 'charger') ||
      ((q.includes('lamp') || q.includes('lamba')) && item.category === 'lamp')
    );
  });

  if (matchedSpecific) {
    const { item, compat } = matchedSpecific;
    return {
      text: isTr
        ? `📚 **${item.title}** için ders uyum analizi:
` +
          `• Öğrenci No: #${profile.studentId} → **${profile.yearLabelTr}** (${profile.department})
` +
          `• Uyum Skoru: **%${compat.score} (${compat.levelTr})**
` +
          `• İlgili Ders: ${compat.matchedCourse}
` +
          `• Neden: ${compat.reasonTr}
` +
          `• Durum: ${item.status === 'available' ? 'Ödünç alınabilir' : item.status} · Tasarruf: ${item.savedTL} TL & ${item.savedCO2} kg CO₂.`
        : `📚 Course compatibility for **${item.title}**:
` +
          `• Student ID #${profile.studentId} → **${profile.yearLabelEn}** (${profile.department})
` +
          `• Match Score: **${compat.score}% (${compat.level})**
` +
          `• Course: ${compat.matchedCourse}
` +
          `• Why: ${compat.reasonEn}
` +
          `• Status: ${item.status} · Saves ${item.savedTL} TL & ${item.savedCO2} kg CO₂.`,
      actions: [{ label: isTr ? 'Circular Sekmesini Aç' : 'Open Circular Tab', tab: 'circular' }],
    };
  }

  // 2. Class year & Circular book compatibility match
  if (
    q.includes('sınıf') ||
    q.includes('sinif') ||
    q.includes('kaçıncı') ||
    q.includes('kacinci') ||
    q.includes('numara') ||
    q.includes('kitap') ||
    q.includes('ders') ||
    q.includes('uyum') ||
    q.includes('circular') ||
    q.includes('book') ||
    q.includes('year') ||
    q.includes('course') ||
    q.includes('match')
  ) {
    const topBooks = rankedItems.filter((x) => x.item.category === 'book');
    const topLines = topBooks
      .map(
        ({ item, compat }) =>
          `• **${item.title}** — **${compat.score}%** (${compat.level}) · ${compat.matchedCourse}`
      )
      .join('\n');

    return {
      text: isTr
        ? `🎓 Öğrenci numaran **#${profile.studentId}** (${profile.entryYear} girişli) olduğundan şu an **${profile.yearLabelTr} — ${profile.department}** olarak görünüyorsun.

` +
          `**Bu dönem derslerin:** ${profile.courses.join(', ')}

` +
          `**Circular Kitap Uyum Sıralaman:**
${topLines}

` +
          `En yüksek eşleşmeyi Circular sekmesinden QR ile hemen ödünç alıp +20 GP kazanabilirsin.`
        : `🎓 Based on Student ID **#${profile.studentId}** (entry ${profile.entryYear}), you are a **${profile.yearLabelEn}** student in **${profile.department}**.

` +
          `**Current Courses:** ${profile.courses.join(', ')}

` +
          `**Circular Textbook Compatibility:**
${topLines}

` +
          `Open the Circular tab to borrow your highest-match book via QR for +20 GP.`,
      actions: [{ label: isTr ? 'Uyumlu Kitapları Gör' : 'View Matching Books', tab: 'circular' }],
    };
  }

  // 3. Where to spend GP / GP Rewards
  if (
    q.includes('gp') ||
    q.includes('harca') ||
    q.includes('ödül') ||
    q.includes('odul') ||
    q.includes('puan') ||
    q.includes('kahve') ||
    q.includes('spend') ||
    q.includes('reward') ||
    q.includes('redeem') ||
    q.includes('store') ||
    q.includes('voucher')
  ) {
    const affordable = GP_REWARDS.filter((r) => r.cost <= gpBalance);
    const listText = affordable
      .slice(0, 4)
      .map((r) => `• **${r.title}** (${r.cost} GP) — ${r.location}`)
      .join('\n');

    return {
      text: isTr
        ? `🎁 Mevcut bakiyen **${gpBalance} GP** (${tier.name} · Bugün ${todayGP}/${DAILY_GP_CAP} GP kazandın).

` +
          (affordable.length > 0
            ? `Şu an hemen alabileceğin **${affordable.length} ödül** var:
${listText}

`
            : `Henüz yeterli GP yok (en düşük ödül 25 GP). Eco Break (+15 GP) veya kitap paylaşımı (+20 GP) ile hızlıca biriktirebilirsin.

`) +
          `Üst bardaki **${gpBalance} GP · Spend** butonundan tüm ödül mağazasını açıp QR kupon oluşturabilirsin.`
        : `🎁 Your current balance is **${gpBalance} GP** (${tier.name} · ${todayGP}/${DAILY_GP_CAP} earned today).

` +
          (affordable.length > 0
            ? `You can redeem **${affordable.length} rewards** right now:
${listText}

`
            : `You need at least 25 GP for the first reward. Try an Eco Break (+15 GP) or Circular book share (+20 GP).

`) +
          `Tap the **${gpBalance} GP · Spend** button in the header to open the full Rewards Store.`,
      actions: [{ label: isTr ? 'GP Harcama Mağazasını Aç' : 'Open GP Rewards Store', tab: 'rewards' }],
    };
  }

  // 4. Library occupancy, floors, desks, active session
  if (
    q.includes('doluluk') ||
    q.includes('kütüphane') ||
    q.includes('kutuphane') ||
    q.includes('kat') ||
    q.includes('masa') ||
    q.includes('boş') ||
    q.includes('bos') ||
    q.includes('yer') ||
    q.includes('occupancy') ||
    q.includes('library') ||
    q.includes('floor') ||
    q.includes('desk') ||
    q.includes('seat')
  ) {
    const sessionLine = state.activeSession
      ? isTr
        ? `Aktif oturumun: **${state.activeSession.deskId}** (${state.activeSession.powerOn ? state.activeSession.watts + 'W Açık' : '0W Kapalı'}).`
        : `Active session: **${state.activeSession.deskId}** (${state.activeSession.powerOn ? state.activeSession.watts + 'W On' : '0W Off'}).`
      : isTr
      ? 'Şu an aktif masa rezervasyonun yok.'
      : 'You have no active desk reservation right now.';

    return {
      text: isTr
        ? `⚡ **Canlı Kütüphane Doluluk Durumu (Simüle):**
` +
          `• **1. Kat:** %${f1Pct} dolu (Açık)
` +
          `• **2. Kat:** ${f2Unlocked ? `Micro-Zone A AÇIK (%${f2Pct}), Zone B kilitli (0W)` : 'Kilitli (0W) — 1. Kat %85 olunca açılır'}
` +
          `• **3. Kat:** Enerji tasarrufu modunda kilitli (0W)
` +
          `• **Şu an boş masalar:** Toplam **${unlockedAvailable.length}** masa (${availPc} PC · ${availStd} Standart)
` +
          `• ${sessionLine}
` +
          `• Çalışma saatleri: ${CAMPUS_INFO.libraryHours}`
        : `⚡ **Live Library Occupancy (Simulated):**
` +
          `• **Floor 1:** ${f1Pct}% occupied (Open)
` +
          `• **Floor 2:** ${f2Unlocked ? `Micro-Zone A UNLOCKED (${f2Pct}%), Zone B locked (0W)` : 'Locked (0W) until Floor 1 ≥ 85%'}
` +
          `• **Floor 3:** Locked in Energy Saver Mode (0W)
` +
          `• **Available unlocked desks:** **${unlockedAvailable.length}** total (${availPc} PC · ${availStd} Standard)
` +
          `• ${sessionLine}
` +
          `• Hours: ${CAMPUS_INFO.libraryHours}`,
      actions: [{ label: isTr ? 'Energy / Masa Haritası' : 'Open Energy Map', tab: 'energy' }],
    };
  }

  // 5. Food, cafeteria queue, rescued meals
  if (
    q.includes('yemek') ||
    q.includes('kafeterya') ||
    q.includes('sıra') ||
    q.includes('sira') ||
    q.includes('açım') ||
    q.includes('bütçe') ||
    q.includes('butce') ||
    q.includes('sandviç') ||
    q.includes('food') ||
    q.includes('cafeteria') ||
    q.includes('queue') ||
    q.includes('meal') ||
    q.includes('lunch')
  ) {
    const { eligible } = mealRouter(
      state.venues,
      state.foodInputs.breakMinutes,
      state.foodInputs.budgetTL
    );
    const venueLines = state.venues
      .map(
        (v) =>
          `• **${v.name}** (${v.item}): ${v.price} TL · Queue ${v.queue} min · Total ${calcVenueTotalTime(v)} min` +
          (v.isRescued ? ` · ${v.rescuedStock} rescued left` : '')
      )
      .join('\n');

    return {
      text: isTr
        ? `🍽️ **Kampüs Yemek & Sıra Durumu:**
${venueLines}

` +
          `Mevcut filtren (${state.foodInputs.breakMinutes} dk / ${state.foodInputs.budgetTL} TL) için **${eligible.length} mekan** uygun.
` +
          `Saatler: ${CAMPUS_INFO.cafeteriaHours}`
        : `🍽️ **Campus Dining & Live Queues:**
${venueLines}

` +
          `**${eligible.length} venues** fit your current filter (${state.foodInputs.breakMinutes} min / ${state.foodInputs.budgetTL} TL).
` +
          `Hours: ${CAMPUS_INFO.cafeteriaHours}`,
      actions: [{ label: isTr ? 'Food Sekmesine Git' : 'Open Food Tab', tab: 'food' }],
    };
  }

  // 6. 2-Hour presence check & breaks
  if (
    q.includes('2 saat') ||
    q.includes('yoklama') ||
    q.includes('geri sayım') ||
    q.includes('mola') ||
    q.includes('check') ||
    q.includes('timer') ||
    q.includes('break')
  ) {
    return {
      text: isTr
        ? `⏱️ **2 Saatlik Yoklama Sistemi:**
` +
          `Aktif masa oturumlarında her 2 saatte bir bildirim gelir ve **02:00** geri sayım başlar. Onaylarsan (+5 GP) elektrik açık kalır, mola alırsan (0W, +5/+15 GP) yerin korunur; yanıt vermezsen elektrik otomatik kesilir (-10 GP).
` +
          `Şu anki durum: ${state.presenceCheck.active ? 'Aktif geri sayım (' + formatCountdown(state.presenceCheck.secondsLeft) + ')' : 'Beklemede'}.`
        : `⏱️ **2-Hour Presence Check Policy:**
` +
          `Every 2 hours, an active desk triggers a **02:00** reply window. Confirming keeps power on (+5 GP), taking an Eco Break suspends power to 0W (+15 GP), and ignoring the timer auto-cuts power (-10 GP).
` +
          `Current status: ${state.presenceCheck.active ? 'Active countdown (' + formatCountdown(state.presenceCheck.secondsLeft) + ')' : 'Standby'}.`,
      actions: [{ label: isTr ? 'Check Sayfasını Aç' : 'Open Check Page', tab: 'check' }],
    };
  }

  // 7. General campus info (hours, shuttle, wifi, copy center)
  if (
    q.includes('okul') ||
    q.includes('kampüs') ||
    q.includes('kampus') ||
    q.includes('saat') ||
    q.includes('servis') ||
    q.includes('ring') ||
    q.includes('shuttle') ||
    q.includes('wifi') ||
    q.includes('eduroam') ||
    q.includes('yazıcı') ||
    q.includes('print') ||
    q.includes('campus') ||
    q.includes('hours') ||
    q.includes('info')
  ) {
    return {
      text: isTr
        ? `🏫 **Genel Kampüs Bilgileri:**
` +
          `• **Kütüphane:** ${CAMPUS_INFO.libraryHours}
` +
          `• **Yemekhane:** ${CAMPUS_INFO.cafeteriaHours}
` +
          `• **Bakery / Rescued:** ${CAMPUS_INFO.bakeryHours}
` +
          `• **Ring Servisi:** ${CAMPUS_INFO.shuttle}
` +
          `• **Wi-Fi:** ${CAMPUS_INFO.wifi}
` +
          `• **Fotokopi:** ${CAMPUS_INFO.copyCenter}`
        : `🏫 **General Campus Info:**
` +
          `• **Library:** ${CAMPUS_INFO.libraryHours}
` +
          `• **Cafeteria:** ${CAMPUS_INFO.cafeteriaHours}
` +
          `• **Bakery / Rescued:** ${CAMPUS_INFO.bakeryHours}
` +
          `• **Shuttle:** ${CAMPUS_INFO.shuttle}
` +
          `• **Wi-Fi:** ${CAMPUS_INFO.wifi}
` +
          `• **Copy Center:** ${CAMPUS_INFO.copyCenter}`,
      actions: [{ label: isTr ? 'Quick Guide' : 'Open Quick Guide', tab: 'guide' }],
    };
  }

  // 8. Default personalized overview
  const bestBook = rankedItems.find((x) => x.item.category === 'book');
  return {
    text: isTr
      ? `Merhaba **${state.user.name.split(' ')[0]}**! Numaran **#${profile.studentId}** üzerinden **${profile.yearLabelTr} (${profile.department})** olduğunu görüyorum.

` +
        `• **Kütüphane 1. Kat:** %${f1Pct} dolu (${unlockedAvailable.length} boş masa)
` +
        `• **GP Bakiyen:** ${gpBalance} GP (${tier.name})
` +
        (bestBook
          ? `• **En Uyumlu Kitap:** ${bestBook.item.title} (**%${bestBook.compat.score}**)

`
          : '\n') +
        `Bana *kütüphane doluluğu*, *derslerine uyumlu kitaplar*, *GP nerede harcanır*, *yemekhane sırası* veya *genel okul saatleri* hakkında soru sorabilirsin.`
      : `Hi **${state.user.name.split(' ')[0]}**! From Student ID **#${profile.studentId}**, I see you're a **${profile.yearLabelEn} (${profile.department})** student.

` +
        `• **Library Floor 1:** ${f1Pct}% occupied (${unlockedAvailable.length} free desks)
` +
        `• **GP Balance:** ${gpBalance} GP (${tier.name})
` +
        (bestBook
          ? `• **Top Book Match:** ${bestBook.item.title} (**${bestBook.compat.score}%**)

`
          : '\n') +
        `Ask me about *library occupancy*, *book compatibility for your courses*, *where to spend GP*, *cafeteria queues*, or *campus hours*.`,
    actions: [
      { label: isTr ? 'GP Mağazası' : 'GP Store', tab: 'rewards' },
      { label: isTr ? 'Kitap Uyumu' : 'Book Match', tab: 'circular' },
    ],
  };
}
