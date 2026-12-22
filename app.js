import {
  PERIODS,
  TIMING,
  OUTSOURCE_TEAM,
  SPEED,
  FUNNEL,
  STAFF_ASSUMPTIONS,
} from "./data.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let state = {
  period: "august",
  funnelType: "warm",
  managersOnShift: OUTSOURCE_TEAM.managersPerShiftAvg,
};

function managersNeededPerShift() {
  const { usefulHoursPerDay, usefulHoursPerManagerShift } = STAFF_ASSUMPTIONS;
  return usefulHoursPerDay / usefulHoursPerManagerShift;
}

function calcStaff() {
  const perShift = managersNeededPerShift();
  const roundedShift = Math.ceil(perShift * 10) / 10;
  const headcount52 =
    Math.ceil((perShift * STAFF_ASSUMPTIONS.schedule52WeekDays) / STAFF_ASSUMPTIONS.schedule52Days);
  const withReserve = Math.ceil(headcount52 * (1 + STAFF_ASSUMPTIONS.reservePct));
  const withPeak = Math.ceil(withReserve * STAFF_ASSUMPTIONS.peakMultiplier);
  return {
    perShift: roundedShift,
    perShiftRounded: Math.ceil(perShift),
    headcount52,
    withReserve,
    withPeak,
  };
}

function loadStatus(managersOnShift) {
  const need = managersNeededPerShift();
  const capacity = managersOnShift * STAFF_ASSUMPTIONS.usefulHoursPerManagerShift;
  const required = STAFF_ASSUMPTIONS.usefulHoursPerDay;
  const ratio = capacity / required;
  let status = "balance";
  let label = "Баланс";
  let detail = "Покрываете суточную норму полезных часов.";
  if (ratio < 0.98) {
    status = "deficit";
    label = "Дефицит";
    detail = `Не хватает ~${Math.ceil(need - managersOnShift)} менеджеров на смене для 48 ч полезной работы.`;
  } else if (ratio > 1.2) {
    status = "reserve";
    label = "Резерв";
    detail = "Есть запас мощности относительно базовой нагрузки.";
  }
  const hoursPerManager =
    managersOnShift > 0 ? required / managersOnShift : required;
  return { status, label, detail, hoursPerManager, capacity, required };
}

function formatHours(h) {
  return `${h.toFixed(1).replace(".", ",")} ч`;
}

function updateKpis() {
  const p = PERIODS[state.period];
  $("#kpi-warm").textContent = p.warmPerDay;
  $("#kpi-hot").textContent = p.hotPerDay;
  $("#kpi-launch").textContent = p.launchAvgContacts;
  $("#kpi-peak").textContent = p.launchPeakContacts;
  const growth =
    ((p.warmPerDay - PERIODS.june.warmPerDay) / PERIODS.june.warmPerDay) * 100;
  $("#kpi-growth").textContent = `+${Math.round(growth)}%`;
  $("#period-label").textContent = p.label;
}

function renderFunnel() {
  const steps = FUNNEL[state.funnelType];
  const container = $("#funnel-steps");
  container.replaceChildren();
  steps.forEach((step, i) => {
    const prev = i === 0 ? 100 : steps[i - 1].count;
    const conv = i === 0 ? 100 : Math.round((step.count / prev) * 100);
    const el = document.createElement("div");
    el.className = "funnel-step";
    el.innerHTML = `
      <div class="funnel-bar" style="--w:${step.count}%"><span>${step.count}</span></div>
      <div class="funnel-meta">
        <strong>${step.stage}</strong>
        ${i > 0 ? `<span class="muted">конверсия ${conv}%</span>` : ""}
      </div>
    `;
    container.appendChild(el);
  });
  const paid = steps[steps.length - 1].count;
  $("#funnel-paid").textContent = paid;
  $("#funnel-type-label").textContent =
    state.funnelType === "warm" ? "тёплые контакты" : "горячие заявки";
}

function updateStaffBlock() {
  const s = calcStaff();
  $("#staff-per-shift").textContent = s.perShiftRounded;
  $("#staff-52").textContent = s.headcount52;
  $("#staff-reserve").textContent = s.withReserve;
  $("#staff-peak").textContent = s.withPeak;
}

function updateScenario() {
  const load = loadStatus(state.managersOnShift);
  $("#scenario-managers").textContent = state.managersOnShift.toFixed(1).replace(".", ",");
  $("#scenario-hours").textContent = formatHours(load.hoursPerManager);
  const badge = $("#scenario-status");
  badge.textContent = load.label;
  badge.dataset.status = load.status;
  $("#scenario-detail").textContent = load.detail;
  const pct = Math.min(100, (load.capacity / load.required) * 100);
  $("#scenario-meter").style.width = `${pct}%`;
  $("#scenario-meter").dataset.status = load.status;
}

function renderTrendChart() {
  const canvas = $("#trend-chart");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const keys = ["june", "july", "august"];
  const warm = keys.map((k) => PERIODS[k].warmPerDay);
  const hot = keys.map((k) => PERIODS[k].hotPerDay);
  const max = Math.max(...warm, ...hot) * 1.15;
  const pad = 28;
  const chartW = w - pad * 2;
  const chartH = h - pad * 2;
  const step = chartW / (keys.length - 1);

  function y(v) {
    return pad + chartH - (v / max) * chartH;
  }

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i <= 4; i++) {
    const gy = pad + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad, gy);
    ctx.lineTo(w - pad, gy);
    ctx.stroke();
  }

  function line(data, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = pad + step * i;
      const yy = y(v);
      if (i === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    });
    ctx.stroke();
    data.forEach((v, i) => {
      const x = pad + step * i;
      const yy = y(v);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, yy, state.period === keys[i] ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  line(warm, "#6ee7b7");
  line(hot, "#fbbf24");

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "11px system-ui";
  keys.forEach((k, i) => {
    const x = pad + step * i;
    ctx.textAlign = "center";
    ctx.fillText(PERIODS[k].label, x, h - 8);
  });
}

function recommendationText() {
  const staff = calcStaff();
  const load = loadStatus(state.managersOnShift);
  return {
    title: "Переходить на собственный отдел продаж — целесообразно",
    bullets: [
      `Поток вырос с ${PERIODS.june.warmPerDay} до ${PERIODS.august.warmPerDay} тёплых контактов/день за лето; пик запуска — до ${PERIODS.august.launchPeakContacts} контактов.`,
      `${Math.round(TIMING.eveningShare * 100)}% обращений приходят ${TIMING.eveningWindow}; при медиане первого касания ${SPEED.medianFirstTouch} и 6% ответов за 15 минут аутсорс не закрывает «горячее» окно.`,
      `При ${STAFF_ASSUMPTIONS.usefulHoursPerDay} полезных часах в сутки нужно ~${staff.perShiftRounded} менеджеров на смене; штат 5/2 — от ${staff.headcount52} чел., с резервом и пиками — ${staff.withPeak}.`,
      `Сейчас на смене в среднем ${OUTSOURCE_TEAM.managersPerShiftAvg} чел., но ${SPEED.automationFirstPct}% диалогов начинает только бот — качество проседает на оплатах (7 из 100 тёплых vs 43 из 100 горячих).`,
    ],
    plan: [
      "Запустить пилот in-house на вечернем слоте (18:00–23:00) и на дни живых эфиров.",
      `Укомплектовать ядро: ${staff.headcount52} менеджеров 5/2 + РОП; ещё ${Math.max(0, staff.withPeak - staff.headcount52)} FTE под пики и отпуска (итого до ${staff.withPeak}).`,
      "SLA: первое живое касание ≤15 мин для горячих, ≤3 ч для тёплых; отключить «авто-заглушку» без эскалации.",
      "Через 6 недель сравнить конверсию в оплату и CAC; аутсорс оставить как overflow на пики.",
    ],
    scenarioNote: load.status === "deficit"
      ? "В выбранном сценарии смены не хватает людей — нагрузка выше нормы."
      : load.status === "reserve"
        ? "В выбранном сценарии есть запас; его можно направить на обучение и вечернюю смену."
        : "Текущий сценарий смены близок к расчётной норме.",
  };
}

function openModal() {
  const r = recommendationText();
  $("#modal-title").textContent = r.title;
  const ul = $("#modal-bullets");
  ul.replaceChildren();
  r.bullets.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    ul.appendChild(li);
  });
  const plan = $("#modal-plan");
  plan.replaceChildren();
  r.plan.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    plan.appendChild(li);
  });
  $("#modal-note").textContent = r.scenarioNote;
  const dlg = $("#reco-dialog");
  if (typeof dlg.showModal === "function") dlg.showModal();
}

function wireChat() {
  const log = $("#chat-log");
  const input = $("#chat-input");
  const replies = [
    {
      keys: ["штат", "людей", "сколько"],
      text: "По допущениям ТЗ: 48 полезных часов в сутки ÷ 7 ч на менеджера ≈ 7 человек на смене. Штат 5/2 — около 10, с резервом и пиками — до 12–14.",
    },
    {
      keys: ["аутсорс", "оставить", "переход"],
      text: "Рекомендация — гибрид: своё ядро на вечер и эфиры, аутсорс на пики. Причина — скорость касания и рост потока без роста качества.",
    },
    {
      keys: ["воронк", "конвер"],
      text: "Из 100 горячих 43 доходят до полной оплаты за 14 дней, из 100 тёплых — только 7. Быстрый ответ критичен для горячих заявок.",
    },
    {
      keys: ["вечер", "18", "поток"],
      text: `64% контактов — ${TIMING.eveningWindow}. Собственная смена в это окно — главный аргумент против текущего аутсорса.`,
    },
  ];

  function botSay(text) {
    const row = document.createElement("div");
    row.className = "chat-msg bot";
    row.textContent = text;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function userSay(text) {
    const row = document.createElement("div");
    row.className = "chat-msg user";
    row.textContent = text;
    log.appendChild(row);
  }

  $("#chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    userSay(q);
    input.value = "";
    const lower = q.toLowerCase();
    const hit = replies.find((r) => r.keys.some((k) => lower.includes(k)));
    botSay(
      hit?.text ??
        "Спросите про штат, воронку, вечерний поток или сравнение с аутсорсом. Или нажмите «Показать рекомендацию» в отчёте.",
    );
  });

  const widget = $("#chat-widget");
  const toggle = $("#chat-widget-toggle");
  toggle.addEventListener("click", () => {
    const open = widget.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    if (open) $("#chat-input").focus();
  });
}

function wireEvents() {
  $$("[data-period]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.period = btn.dataset.period;
      $$("[data-period]").forEach((b) => b.classList.toggle("active", b === btn));
      updateKpis();
      renderTrendChart();
    });
  });

  $$("[data-funnel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.funnelType = btn.dataset.funnel;
      $$("[data-funnel]").forEach((b) => b.classList.toggle("active", b === btn));
      renderFunnel();
    });
  });

  const slider = $("#managers-slider");
  slider.addEventListener("input", () => {
    state.managersOnShift = Number(slider.value);
    updateScenario();
  });

  $("#show-reco").addEventListener("click", openModal);
  $("#modal-close").addEventListener("click", () => $("#reco-dialog").close());

  window.addEventListener("resize", () => renderTrendChart());
}

function init() {
  updateKpis();
  renderFunnel();
  updateStaffBlock();
  updateScenario();
  renderTrendChart();
  wireEvents();
  wireChat();
}

init();