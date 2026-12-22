export type PeriodId = "june" | "july" | "august"

export const PERIODS = {
  june: {
    id: "june" as const,
    label: "Июнь",
    warmPerDay: 92,
    hotPerDay: 9,
    launchAvgContacts: 280,
    launchPeakContacts: 410,
    peakHotPerDay: 52,
  },
  july: {
    id: "july" as const,
    label: "Июль",
    warmPerDay: 127,
    hotPerDay: 14,
    launchAvgContacts: 360,
    launchPeakContacts: 540,
    peakHotPerDay: 68,
  },
  august: {
    id: "august" as const,
    label: "Август",
    warmPerDay: 176,
    hotPerDay: 18,
    launchAvgContacts: 420,
    launchPeakContacts: 690,
    peakHotPerDay: 86,
    warmToHotRatio: 9.8,
  },
}

export const TIMING = {
  eveningShare: 0.64,
  eveningWindow: "18:30–22:30",
  workDaysPerWeek: 7,
  peakLaunchDays: 2,
}

export const OUTSOURCE_TEAM = { managersPerShiftAvg: 9.2 }

export const SPEED = {
  medianFirstTouch: "8 ч 40 мин",
  within15minPct: 6,
  within3hPct: 34,
  automationFirstPct: 65,
}

export const FUNNEL = {
  warm: [
    { stage: "Начали диалог", count: 64 },
    { stage: "Оформили заказ или внесли деньги", count: 18 },
    { stage: "Полностью оплатили за 14 дней", count: 7 },
  ],
  hot: [
    { stage: "Начали диалог", count: 82 },
    { stage: "Оформили заказ или внесли деньги", count: 61 },
    { stage: "Полностью оплатили за 14 дней", count: 43 },
  ],
}

export const STAFF_ASSUMPTIONS = {
  usefulHoursPerDay: 48,
  usefulHoursPerManagerShift: 7,
  schedule52Days: 5,
  schedule52WeekDays: 7,
  reservePct: 0.18,
  peakMultiplier: 1.15,
}

export const TREND_ROWS = [
  { month: "Июнь", warm: PERIODS.june.warmPerDay, hot: PERIODS.june.hotPerDay },
  { month: "Июль", warm: PERIODS.july.warmPerDay, hot: PERIODS.july.hotPerDay },
  { month: "Август", warm: PERIODS.august.warmPerDay, hot: PERIODS.august.hotPerDay },
]