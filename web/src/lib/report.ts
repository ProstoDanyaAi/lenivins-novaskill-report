import { OUTSOURCE_TEAM, PERIODS, STAFF_ASSUMPTIONS, type PeriodId } from "@/data"

export function managersNeededPerShift() {
  return STAFF_ASSUMPTIONS.usefulHoursPerDay / STAFF_ASSUMPTIONS.usefulHoursPerManagerShift
}

export function calcStaff() {
  const perShift = managersNeededPerShift()
  const perShiftRounded = Math.ceil(perShift)
  const headcount52 = Math.ceil(
    (perShift * STAFF_ASSUMPTIONS.schedule52WeekDays) / STAFF_ASSUMPTIONS.schedule52Days,
  )
  const withReserve = Math.ceil(headcount52 * (1 + STAFF_ASSUMPTIONS.reservePct))
  const withPeak = Math.ceil(withReserve * STAFF_ASSUMPTIONS.peakMultiplier)
  return { perShift, perShiftRounded, headcount52, withReserve, withPeak }
}

export function loadStatus(managersOnShift: number) {
  const need = managersNeededPerShift()
  const capacity = managersOnShift * STAFF_ASSUMPTIONS.usefulHoursPerManagerShift
  const required = STAFF_ASSUMPTIONS.usefulHoursPerDay
  const ratio = capacity / required
  let status: "deficit" | "balance" | "reserve" = "balance"
  let label = "Баланс"
  let detail = "Покрываете суточную норму полезных часов."
  if (ratio < 0.98) {
    status = "deficit"
    label = "Дефицит"
    detail = `Не хватает ~${Math.ceil(need - managersOnShift)} менеджеров на смене для 48 ч полезной работы.`
  } else if (ratio > 1.2) {
    status = "reserve"
    label = "Резерв"
    detail = "Есть запас мощности относительно базовой нагрузки."
  }
  const hoursPerManager = managersOnShift > 0 ? required / managersOnShift : required
  return { status, label, detail, hoursPerManager, capacity, required, ratio }
}

export function warmGrowthPct(period: PeriodId) {
  const p = PERIODS[period]
  return Math.round(((p.warmPerDay - PERIODS.june.warmPerDay) / PERIODS.june.warmPerDay) * 100)
}

export function recommendation(managersOnShift: number) {
  const staff = calcStaff()
  const load = loadStatus(managersOnShift)
  return {
    title: "Переходить на собственный отдел продаж — целесообразно",
    bullets: [
      `Поток вырос с ${PERIODS.june.warmPerDay} до ${PERIODS.august.warmPerDay} тёплых контактов/день; пик эфира — до ${PERIODS.august.launchPeakContacts}.`,
      `64% обращений вечером; медиана первого касания 8 ч 40 мин и 6% ответов за 15 минут — аутсорс не закрывает «горячее» окно.`,
      `Нужно ~${staff.perShiftRounded} менеджеров на смене; штат 5/2 — от ${staff.headcount52}, с резервом и пиками — ${staff.withPeak}.`,
      `Сейчас ~${OUTSOURCE_TEAM.managersPerShiftAvg} на смене, но 65% диалогов начинает только бот (7 vs 43 оплат из 100 тёплых/горячих).`,
    ],
    plan: [
      "Пилот in-house на вечернем слоте (18:00–23:00) и дни эфиров.",
      `Ядро: ${staff.headcount52} менеджеров 5/2 + РОП; до ${staff.withPeak} FTE с резервом под пики.`,
      "SLA: ≤15 мин для горячих, ≤3 ч для тёплых; эскалация с бота на менеджера.",
      "Через 6 недель — сравнить конверсию; аутсорс оставить на overflow.",
    ],
    scenarioNote: load.detail,
  }
}