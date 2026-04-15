import {
  DEFAULTS,
  calculateScenario,
  downloadPdfReport,
  formatCurrency
} from "./calculator.js";
import {
  downloadGuidePdf,
  renderGuideMarkup
} from "./guide-content.js";

const formRefs = {
  programType: document.getElementById("program-type"),
  technology: document.getElementById("technology"),
  acquisition: document.getElementById("acquisition"),
  lettuceBaseline: document.getElementById("lettuce-baseline"),
  otherBaseline: document.getElementById("other-baseline"),
  lettuceAcres: document.getElementById("lettuce-acres"),
  lettuceWeedPressure: document.getElementById("lettuce-weed-pressure"),
  lettuceLaborRate: document.getElementById("lettuce-labor-rate"),
  lettuceCurrentCultivatorPasses: document.getElementById("lettuce-current-cultivator-passes"),
  lettuceCurrentCultivatorCost: document.getElementById("lettuce-current-cultivator-cost"),
  lettuceCurrentThinningHours: document.getElementById("lettuce-current-thinning-hours"),
  lettuceCurrentMantisService: document.getElementById("lettuce-current-mantis-service"),
  lettuceCurrentFollowUpHours: document.getElementById("lettuce-current-followup-hours"),
  lettuceCandidateService: document.getElementById("lettuce-candidate-service"),
  lettuceMachineSpeed: document.getElementById("lettuce-machine-speed"),
  lettuceOperatorRate: document.getElementById("lettuce-operator-rate"),
  lettuceFuelCost: document.getElementById("lettuce-fuel-cost"),
  lettuceResidualDoubles: document.getElementById("lettuce-residual-doubles"),
  lettuceResidualTrueDoubles: document.getElementById("lettuce-residual-true-doubles"),
  lettuceResidualWeeds: document.getElementById("lettuce-residual-weeds"),
  otherAcres: document.getElementById("other-acres"),
  otherWeedPressure: document.getElementById("other-weed-pressure"),
  otherLaborRate: document.getElementById("other-labor-rate"),
  otherCurrentCultivatorPasses: document.getElementById("other-current-cultivator-passes"),
  otherCurrentCultivatorCost: document.getElementById("other-current-cultivator-cost"),
  otherCurrentHandHours: document.getElementById("other-current-hand-hours"),
  otherCandidateService: document.getElementById("other-candidate-service"),
  otherMachineSpeed: document.getElementById("other-machine-speed"),
  otherOperatorRate: document.getElementById("other-operator-rate"),
  otherFuelCost: document.getElementById("other-fuel-cost"),
  otherResidualHours: document.getElementById("other-residual-hours"),
  otherPrecisionEnabled: document.getElementById("other-precision-enabled"),
  otherPrecisionPasses: document.getElementById("other-precision-passes"),
  otherBlanketCost: document.getElementById("other-blanket-cost"),
  otherPrecisionSavingsPct: document.getElementById("other-precision-savings"),
  purchasePrice: document.getElementById("purchase-price"),
  machineLifeYears: document.getElementById("machine-life-years"),
  annualSubscription: document.getElementById("annual-subscription"),
  lettuceModelFee: document.getElementById("lettuce-model-fee"),
  otherModelFee: document.getElementById("other-model-fee")
};

const lettuceSection = document.getElementById("lettuce-section");
const otherSection = document.getElementById("other-section");
const precisionSection = document.getElementById("precision-section");
const precisionDetailSection = document.getElementById("precision-detail-section");
const purchaseSection = document.getElementById("purchase-section");
const serviceNote = document.getElementById("service-note");
const lettuceModelFeeField = document.getElementById("lettuce-model-fee-field");
const otherModelFeeField = document.getElementById("other-model-fee-field");
const metricGrid = document.getElementById("metric-grid");
const comparisonRows = document.getElementById("comparison-rows");
const resultStatus = document.getElementById("result-status");
const resultInsight = document.getElementById("result-insight");
const downloadReportButton = document.getElementById("download-report");

const openGuideButton = document.getElementById("open-guide");
const guideModal = document.getElementById("guide-modal");
const guideBackdrop = document.getElementById("guide-backdrop");
const guideCloseButton = document.getElementById("guide-close");
const guideDownloadButton = document.getElementById("guide-download-pdf");
const guideModalContent = document.getElementById("guide-modal-content");

let latestModel = null;

function clearNumericInputs() {
  document.querySelectorAll('input[type="number"]').forEach((input) => {
    input.value = "";
  });
  formRefs.otherPrecisionEnabled.checked = false;
}

function collectRawInputs() {
  return {
    programType: formRefs.programType.value,
    technology: formRefs.technology.value,
    acquisition: formRefs.acquisition.value,
    lettuceBaseline: formRefs.lettuceBaseline.value,
    otherBaseline: formRefs.otherBaseline.value,
    lettuceAcres: formRefs.lettuceAcres.value,
    lettuceWeedPressure: formRefs.lettuceWeedPressure.value,
    lettuceLaborRate: formRefs.lettuceLaborRate.value,
    lettuceCurrentCultivatorPasses: formRefs.lettuceCurrentCultivatorPasses.value,
    lettuceCurrentCultivatorCost: formRefs.lettuceCurrentCultivatorCost.value,
    lettuceCurrentThinningHours: formRefs.lettuceCurrentThinningHours.value,
    lettuceCurrentMantisService: formRefs.lettuceCurrentMantisService.value,
    lettuceCurrentFollowUpHours: formRefs.lettuceCurrentFollowUpHours.value,
    lettuceCandidateService: formRefs.lettuceCandidateService.value,
    lettuceMachineSpeed: formRefs.lettuceMachineSpeed.value,
    lettuceOperatorRate: formRefs.lettuceOperatorRate.value,
    lettuceFuelCost: formRefs.lettuceFuelCost.value,
    lettuceResidualDoubles: formRefs.lettuceResidualDoubles.value,
    lettuceResidualTrueDoubles: formRefs.lettuceResidualTrueDoubles.value,
    lettuceResidualWeeds: formRefs.lettuceResidualWeeds.value,
    otherAcres: formRefs.otherAcres.value,
    otherWeedPressure: formRefs.otherWeedPressure.value,
    otherLaborRate: formRefs.otherLaborRate.value,
    otherCurrentCultivatorPasses: formRefs.otherCurrentCultivatorPasses.value,
    otherCurrentCultivatorCost: formRefs.otherCurrentCultivatorCost.value,
    otherCurrentHandHours: formRefs.otherCurrentHandHours.value,
    otherCandidateService: formRefs.otherCandidateService.value,
    otherMachineSpeed: formRefs.otherMachineSpeed.value,
    otherOperatorRate: formRefs.otherOperatorRate.value,
    otherFuelCost: formRefs.otherFuelCost.value,
    otherResidualHours: formRefs.otherResidualHours.value,
    otherPrecisionEnabled: formRefs.otherPrecisionEnabled.checked,
    otherPrecisionPasses: formRefs.otherPrecisionPasses.value,
    otherBlanketCost: formRefs.otherBlanketCost.value,
    otherPrecisionSavingsPct: formRefs.otherPrecisionSavingsPct.value,
    purchasePrice: formRefs.purchasePrice.value,
    machineLifeYears: formRefs.machineLifeYears.value,
    annualSubscription: formRefs.annualSubscription.value,
    lettuceModelFee: formRefs.lettuceModelFee.value,
    otherModelFee: formRefs.otherModelFee.value
  };
}

function getVisibleRequiredFields() {
  const raw = collectRawInputs();
  const ids = [];

  if (raw.programType !== "other_only") {
    ids.push(
      "lettuceAcres",
      "lettuceWeedPressure",
      "lettuceLaborRate",
      "lettuceCurrentCultivatorPasses",
      "lettuceCurrentCultivatorCost",
      "lettuceCurrentThinningHours",
      "lettuceCurrentMantisService",
      "lettuceCurrentFollowUpHours",
      "lettuceCandidateService",
      "lettuceMachineSpeed",
      "lettuceOperatorRate",
      "lettuceFuelCost",
      "lettuceResidualDoubles",
      "lettuceResidualTrueDoubles",
      "lettuceResidualWeeds"
    );
  }

  if (raw.programType !== "lettuce_only") {
    ids.push(
      "otherAcres",
      "otherWeedPressure",
      "otherLaborRate",
      "otherCurrentCultivatorPasses",
      "otherCurrentCultivatorCost",
      "otherCurrentHandHours",
      "otherCandidateService",
      "otherMachineSpeed",
      "otherOperatorRate",
      "otherFuelCost",
      "otherResidualHours"
    );

    if (raw.technology === "ai_sprayer" && raw.otherPrecisionEnabled) {
      ids.push("otherPrecisionPasses", "otherBlanketCost", "otherPrecisionSavingsPct");
    }
  }

  if (raw.acquisition === "purchase") {
    ids.push("purchasePrice", "machineLifeYears", "annualSubscription");
    if (raw.programType !== "other_only") {
      ids.push("lettuceModelFee");
    }
    if (raw.programType !== "lettuce_only") {
      ids.push("otherModelFee");
    }
  }

  return ids;
}

function hasAllVisibleInputs() {
  return getVisibleRequiredFields().every((key) => formRefs[key].value.trim() !== "");
}

function renderEmptyState() {
  latestModel = null;
  metricGrid.innerHTML = "";
  comparisonRows.innerHTML = "";
  resultStatus.textContent = "Enter your own values to generate results. Use “How to use the calculator” if you want a field-by-field guide.";
  resultInsight.textContent = "The calculator will summarize annual savings, labor changes, follow-up crew needs, and ownership economics once the visible fields are filled in.";
  downloadReportButton.disabled = true;
}

function metricCard(label, value, tone = "") {
  return `
    <article class="metric-card ${tone}">
      <span class="metric-label">${label}</span>
      <strong class="metric-value">${value}</strong>
    </article>
  `;
}

function renderResults(model) {
  latestModel = model;

  resultStatus.textContent = `${model.selections.programLabel} compared against a ${model.selections.technologyLabel} ${model.selections.acquisitionLabel.toLowerCase()} scenario.`;
  metricGrid.innerHTML = [
    metricCard("Current cost per acre", model.display.currentCostPerAcre),
    metricCard("Candidate cost per acre", model.display.candidateCostPerAcre),
    metricCard("Annual savings", model.display.annualSavings, model.annualSavings >= 0 ? "positive" : "negative"),
    metricCard("Labor hours saved", model.display.laborHoursSaved),
    metricCard(model.display.followUpMetricLabel, model.display.followUpHoursPerAc),
    metricCard("Crew-free target", model.display.crewFreeValue),
    metricCard("Payback", model.display.paybackYears),
    metricCard("ROI", model.display.roiPct),
    metricCard("Precision savings", model.display.precisionSavings),
    metricCard("Cultivator passes avoided", model.display.cultivatorPassesAvoided)
  ].join("");

  comparisonRows.innerHTML = model.comparisonRows.map((row) => `
    <tr>
      <td>${row.label}</td>
      <td>${formatCurrency(row.current)}</td>
      <td>${formatCurrency(row.candidate)}</td>
    </tr>
  `).join("");

  resultInsight.textContent = model.insight;
  downloadReportButton.disabled = false;
}

function syncVisibility() {
  const raw = collectRawInputs();
  const showLettuce = raw.programType !== "other_only";
  const showOther = raw.programType !== "lettuce_only";
  const showPrecision = showOther && raw.technology === "ai_sprayer";
  const showPrecisionDetail = showPrecision && raw.otherPrecisionEnabled;
  const showPurchase = raw.acquisition === "purchase";

  lettuceSection.hidden = !showLettuce;
  otherSection.hidden = !showOther;
  precisionSection.hidden = !showPrecision;
  precisionDetailSection.hidden = !showPrecisionDetail;
  purchaseSection.hidden = !showPurchase;
  serviceNote.hidden = showPurchase;
  lettuceModelFeeField.hidden = !showLettuce;
  otherModelFeeField.hidden = !showOther;
}

function render() {
  syncVisibility();

  if (!hasAllVisibleInputs()) {
    renderEmptyState();
    return;
  }

  const model = calculateScenario(collectRawInputs());
  renderResults(model);
}

function openGuideModal() {
  guideModal.hidden = false;
  document.body.classList.add("modal-open");
}

function closeGuideModal() {
  guideModal.hidden = true;
  document.body.classList.remove("modal-open");
}

Object.entries(DEFAULTS).forEach(([key, value]) => {
  if (formRefs[key]) {
    formRefs[key].value = value;
  }
});

clearNumericInputs();
guideModalContent.innerHTML = renderGuideMarkup();
render();

document.addEventListener("input", render);
document.addEventListener("change", render);
downloadReportButton.addEventListener("click", () => {
  if (latestModel) {
    downloadPdfReport(latestModel);
  }
});

openGuideButton.addEventListener("click", openGuideModal);
guideCloseButton.addEventListener("click", closeGuideModal);
guideBackdrop.addEventListener("click", closeGuideModal);
guideDownloadButton.addEventListener("click", downloadGuidePdf);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !guideModal.hidden) {
    closeGuideModal();
  }
});
