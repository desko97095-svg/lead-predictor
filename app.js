const translations = {
  en: {
    language: "Language",
    currency: "Currency",
    campaignStart: "Campaign Start",
    campaignEnd: "Campaign End",
    totalRevenue: "Total Revenue",
    avgOrderValue: "Avg. Order Value",
    months: "Months",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    leadResponseRate: "Lead Response Rate",
    prospectResponseRate: "Prospect Response Rate",
    people: "people",
    monthPrefix: "Month #",
  },
  bg: {
    language: "Език",
    currency: "Валута",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Общ оборот",
    avgOrderValue: "Средна стойност на поръчка",
    months: "Месеци",
    prospects: "Контакти",
    leads: "Потенциални клиенти",
    customers: "Клиенти",
    leadResponseRate: "Отговори от потенциални клиенти",
    prospectResponseRate: "Отговори от контакти",
    people: "души",
    monthPrefix: "Месец #",
  },
};

const currencySymbols = {
  USD: "$",
  EUR: "€",
  BGN: "лв.",
};

const elements = {
  languageSelect: document.getElementById("languageSelect"),
  currencySelect: document.getElementById("currencySelect"),
  campaignStart: document.getElementById("campaignStart"),
  campaignEnd: document.getElementById("campaignEnd"),
  totalRevenue: document.getElementById("totalRevenue"),
  avgOrderValue: document.getElementById("avgOrderValue"),
  revenueCurrencySymbol: document.getElementById("revenueCurrencySymbol"),
  aovCurrencySymbol: document.getElementById("aovCurrencySymbol"),
  leadResponseRate: document.getElementById("leadResponseRate"),
  prospectResponseRate: document.getElementById("prospectResponseRate"),
  leadResponseRateValue: document.getElementById("leadResponseRateValue"),
  prospectResponseRateValue: document.getElementById("prospectResponseRateValue"),
  prospectsValue: document.getElementById("prospectsValue"),
  leadsValue: document.getElementById("leadsValue"),
  customersValue: document.getElementById("customersValue"),
  prospectsPercent: document.getElementById("prospectsPercent"),
  leadsPercent: document.getElementById("leadsPercent"),
  customersPercent: document.getElementById("customersPercent"),
  prospectsBar: document.getElementById("prospectsBar"),
  leadsBar: document.getElementById("leadsBar"),
  customersBar: document.getElementById("customersBar"),
  chartGrid: document.getElementById("chartGrid"),
  chartBars: document.getElementById("chartBars"),
  chartXAxis: document.getElementById("chartXAxis"),
  chartTooltip: document.getElementById("chartTooltip"),
  chartArea: document.getElementById("chartArea"),
};

function getCurrentTranslations() {
  return translations[elements.languageSelect.value] || translations.en;
}

function applyLanguage() {
  const t = getCurrentTranslations();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (t[key]) {
      el.textContent = t[key];
    }
  });
}

function applyCurrency() {
  const symbol = currencySymbols[elements.currencySelect.value] || "$";
  elements.revenueCurrencySymbol.textContent = symbol;
  elements.aovCurrencySymbol.textContent = symbol;
}

function getCampaignMonths() {
  const start = new Date(elements.campaignStart.value);
  const end = new Date(elements.campaignEnd.value);

  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
    return 6;
  }

  const diffDays = (end - start) / (1000 * 60 * 60 * 24);
  const months = Math.round(diffDays / 30);
  return Math.max(1, Math.min(24, months));
}

function calculateMetrics() {
  const totalRevenue = Math.max(0, parseFloat(elements.totalRevenue.value) || 0);
  const avgOrderValue = Math.max(1, parseFloat(elements.avgOrderValue.value) || 1);
  const leadRate = Math.max(1, parseFloat(elements.leadResponseRate.value) || 1);
  const prospectRate = Math.max(1, parseFloat(elements.prospectResponseRate.value) || 1);

  // Formula 01: Customers = Total Revenue / Avg. Order Value
  const customers = totalRevenue / avgOrderValue;

  // Formula 02: Leads = Customers * 100 / Lead Response Rate
  const leads = (customers * 100) / leadRate;

  // Formula 03: Prospects = Leads * 100 / Prospect Response Rate
  const prospects = (leads * 100) / prospectRate;

  return {
    customers: Math.round(customers),
    leads: Math.round(leads),
    prospects: Math.round(prospects),
    leadRate,
    prospectRate,
  };
}

function updateSliderFill(slider) {
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value) || 0;
  const percent = ((val - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(to right, var(--slider-fill) 0%, var(--slider-fill) ${percent}%, var(--slider-track) ${percent}%, var(--slider-track) 100%)`;
}

function updateKPIs(metrics) {
  const { prospects, leads, customers } = metrics;

  elements.prospectsValue.textContent = prospects.toLocaleString();
  elements.leadsValue.textContent = leads.toLocaleString();
  elements.customersValue.textContent = customers.toLocaleString();

  const leadsPct = prospects > 0 ? Math.round((leads / prospects) * 100) : 0;
  const customersPct = prospects > 0 ? Math.round((customers / prospects) * 100) : 0;

  elements.prospectsPercent.textContent = prospects > 0 ? "100%" : "0%";
  elements.leadsPercent.textContent = `${leadsPct}%`;
  elements.customersPercent.textContent = `${customersPct}%`;

  elements.prospectsBar.style.width = prospects > 0 ? "100%" : "0%";
  elements.leadsBar.style.width = `${Math.min(100, leadsPct)}%`;
  elements.customersBar.style.width = `${Math.min(100, customersPct)}%`;
}

function renderChart(metrics) {
  const t = getCurrentTranslations();
  const months = getCampaignMonths();
  const maxPeople = Math.max(10, metrics.prospects);
  const step = Math.ceil(maxPeople / 6 / 10) * 10 || 20;
  const axisMax = Math.max(maxPeople, step * 6);

  elements.chartGrid.innerHTML = "";
  elements.chartXAxis.innerHTML = "";
  elements.chartBars.innerHTML = "";

  const ticksCount = 6;
  for (let i = 0; i <= ticksCount; i++) {
    const val = Math.round((axisMax / ticksCount) * i);
    const leftPct = (i / ticksCount) * 100;

    if (i > 0) {
      const line = document.createElement("div");
      line.className = "grid-line-v";
      line.style.left = `${leftPct}%`;
      elements.chartGrid.appendChild(line);
    }

    const tick = document.createElement("div");
    tick.className = "x-tick";
    tick.style.left = `${leftPct}%`;
    tick.textContent = `${val} ${t.people}`;
    elements.chartXAxis.appendChild(tick);
  }

  for (let m = 1; m <= months; m++) {
    const ratio = m / months;
    const mProspects = Math.round(metrics.prospects * ratio);
    const mLeads = Math.round(metrics.leads * ratio);
    const mCustomers = Math.round(metrics.customers * ratio);

    const row = document.createElement("div");
    row.className = "chart-row";

    const label = document.createElement("span");
    label.className = "chart-row-label";
    label.textContent = m;
    row.appendChild(label);

    const barProspects = document.createElement("div");
    barProspects.className = "bar-layer bar-prospects";
    barProspects.style.width = `${(mProspects / axisMax) * 100}%`;

    const barLeads = document.createElement("div");
    barLeads.className = "bar-layer bar-leads";
    barLeads.style.width = `${(mLeads / axisMax) * 100}%`;

    const barCustomers = document.createElement("div");
    barCustomers.className = "bar-layer bar-customers";
    barCustomers.style.width = `${(mCustomers / axisMax) * 100}%`;

    row.appendChild(barProspects);
    row.appendChild(barLeads);
    row.appendChild(barCustomers);

    row.addEventListener("mousemove", (e) => {
      const rect = elements.chartArea.getBoundingClientRect();
      elements.chartTooltip.innerHTML = `
        <strong>${t.monthPrefix}${m}</strong><br />
        ${t.prospects}: ${mProspects.toLocaleString()}<br />
        ${t.leads}: ${mLeads.toLocaleString()}<br />
        ${t.customers}: ${mCustomers.toLocaleString()}
      `;
      elements.chartTooltip.hidden = false;
      elements.chartTooltip.style.left = `${e.clientX - rect.left + 14}px`;
      elements.chartTooltip.style.top = `${e.clientY - rect.top - 20}px`;
    });

    row.addEventListener("mouseleave", () => {
      elements.chartTooltip.hidden = true;
    });

    elements.chartBars.appendChild(row);
  }
}

function updateCalculator() {
  applyLanguage();
  applyCurrency();

  const metrics = calculateMetrics();

  elements.leadResponseRateValue.textContent = `${metrics.leadRate.toFixed(2)}%`;
  elements.prospectResponseRateValue.textContent = `${metrics.prospectRate.toFixed(2)}%`;

  updateSliderFill(elements.leadResponseRate);
  updateSliderFill(elements.prospectResponseRate);
  updateKPIs(metrics);
  renderChart(metrics);
}

[
  elements.languageSelect,
  elements.currencySelect,
  elements.totalRevenue,
  elements.avgOrderValue,
  elements.leadResponseRate,
  elements.prospectResponseRate,
  elements.campaignStart,
  elements.campaignEnd,
].forEach((input) => {
  input.addEventListener("input", updateCalculator);
  input.addEventListener("change", updateCalculator);
});

updateCalculator();
