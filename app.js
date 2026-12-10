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

function updateCalculator() {
  const metrics = calculateMetrics();

  elements.leadResponseRateValue.textContent = `${metrics.leadRate.toFixed(2)}%`;
  elements.prospectResponseRateValue.textContent = `${metrics.prospectRate.toFixed(2)}%`;

  updateSliderFill(elements.leadResponseRate);
  updateSliderFill(elements.prospectResponseRate);
  updateKPIs(metrics);
}

[
  elements.totalRevenue,
  elements.avgOrderValue,
  elements.leadResponseRate,
  elements.prospectResponseRate,
  elements.campaignStart,
  elements.campaignEnd,
].forEach((input) => {
  input.addEventListener("input", updateCalculator);
});

updateCalculator();
