const campaignForm = document.querySelector("#campaign-form");
const revenueInput = document.querySelector("#total-revenue");
const orderValueInput = document.querySelector("#average-order-value");
const currencyInput = document.querySelector("#currency");
const leadRateInput = document.querySelector("#lead-response-rate");
const prospectRateInput = document.querySelector("#prospect-response-rate");
const validationMessage = document.querySelector("#validation-message");
const campaignStartInput = document.querySelector("#campaign-start");
const campaignEndInput = document.querySelector("#campaign-end");
const currencyCodeOutputs = document.querySelectorAll(".currency-code");
function formatNumber(value) {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2,
  }).format(value);
}

function setMetric(id, value) {
  document.querySelector(`#${id}-value`).textContent = formatNumber(value);
  document.querySelector(`#${id}-chart-value`).textContent = formatNumber(value);
}
function validateCampaignDates() {
  const startDate = campaignStartInput.value;
  const endDate = campaignEndInput.value;

  campaignEndInput.min = startDate;

  if (startDate && endDate && endDate < startDate) {
    campaignEndInput.setCustomValidity(
      "Campaign end date must be on or after the start date."
    );
    validationMessage.textContent =
      "Campaign end date must be on or after the start date.";
    return false;
  }

  campaignEndInput.setCustomValidity("");
  return true;
}
function clearMetrics() {
  ["prospects", "leads", "customers"].forEach((name) => {
    document.querySelector(`#${name}-value`).textContent = "—";
    document.querySelector(`#${name}-chart-value`).textContent = "—";
    document.querySelector(`#${name}-bar`).style.width = "0%";
  });

  document.querySelector("#prospects-share").textContent = "—";
  document.querySelector("#leads-share").textContent = "—";
  document.querySelector("#customers-share").textContent = "—";

  ["prospects", "leads", "customers"].forEach((name) => {
    document.querySelector(`#${name}-share-fill`).style.width = "0%";
  });

  document.querySelectorAll(".chart-track").forEach((track) => {
    track.setAttribute("aria-valuemax", "0");
    track.setAttribute("aria-valuenow", "0");
  });
}

function updateChart(values) {
  const maximum = Math.max(...Object.values(values));

  Object.entries(values).forEach(([name, value]) => {
    const bar = document.querySelector(`#${name}-bar`);
    const track = bar.parentElement;
    const width = maximum === 0 ? 0 : (value / maximum) * 100;

    bar.style.width = `${width}%`;
    track.setAttribute("aria-valuemax", String(maximum));
    track.setAttribute("aria-valuenow", String(value));
  });
}

function updateShare(id, percentage) {
  const roundedPercentage = Math.round(percentage);
  document.querySelector(`#${id}-share`).textContent = `${roundedPercentage}%`;
  document.querySelector(`#${id}-share-fill`).style.width = `${Math.min(roundedPercentage, 100)}%`;
}

function updateRateOutput(input, output) {
  const percentage = Number(input.value);
  output.value = `${percentage}%`;
  output.textContent = `${percentage}%`;

  const progress = ((percentage - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
  input.style.setProperty("--range-progress", `${progress}%`);
}

function updateForecast() {
  updateRateOutput(leadRateInput, document.querySelector("#lead-response-output"));
  updateRateOutput(prospectRateInput, document.querySelector("#prospect-response-output"));
if (!validateCampaignDates()) {
  clearMetrics();
  return;
}
  const revenue = revenueInput.value.trim() === "" ? NaN : Number(revenueInput.value);
  const averageOrderValue = orderValueInput.value.trim() === "" ? NaN : Number(orderValueInput.value);

  if (!Number.isFinite(revenue) || revenue < 0) {
    validationMessage.textContent = "Enter a valid total revenue of zero or more.";
    clearMetrics();
    return;
  }

  if (!Number.isFinite(averageOrderValue) || averageOrderValue <= 0) {
    validationMessage.textContent = "Enter an average order value greater than zero.";
    clearMetrics();
    return;
  }

  const leadResponseRate = Number(leadRateInput.value);
  const prospectResponseRate = Number(prospectRateInput.value);

  // Slider minimums keep both rates above zero, so these divisions stay defined.
  const customers = revenue / averageOrderValue;
  const leads = (customers * 100) / leadResponseRate;
  const prospects = (leads * 100) / prospectResponseRate;
  const values = { prospects, leads, customers };

  validationMessage.textContent = "";
  setMetric("prospects", prospects);
  setMetric("leads", leads);
  setMetric("customers", customers);
  updateChart(values);

  updateShare("prospects", 100);
  updateShare("leads", prospectResponseRate);
  updateShare("customers", leadResponseRate);
}

campaignForm.addEventListener("input", updateForecast);
campaignForm.addEventListener("submit", (event) => event.preventDefault());
leadRateInput.addEventListener("input", updateForecast);
prospectRateInput.addEventListener("input", updateForecast);
function updateCurrencyLabels() {
  currencyCodeOutputs.forEach((output) => {
    output.textContent = currencyInput.value;
  });
}
updateForecast();
campaignForm.addEventListener("reset", () => {
  setTimeout(() => {
    leadRateInput.value = "40";
    prospectRateInput.value = "20";
    updateForecast();
  }, 0);
});
currencyInput.addEventListener("change", updateCurrencyLabels);
updateCurrencyLabels();