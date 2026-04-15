import { downloadTextPdf } from "./pdf-utils.js";

export const DEFAULTS = {
  programType: "lettuce_only",
  technology: "ai_sprayer",
  acquisition: "service",
  lettuceBaseline: "hand_cultivator",
  otherBaseline: "cultivator_hand"
};

export const OPTION_LABELS = {
  programType: {
    lettuce_only: "Lettuce only",
    other_only: "Other crops only",
    lettuce_plus_other: "Lettuce + other crops"
  },
  technology: {
    ai_sprayer: "AI sprayer",
    laser_weeder: "Laser weeder"
  },
  acquisition: {
    service: "Service",
    purchase: "Purchase"
  },
  lettuceBaseline: {
    hand_cultivator: "Hand thinning + cultivator",
    mantis_followup: "Mantis + follow-up crew",
    mantis_cleanup: "Mantis + cleanup cultivator"
  },
  otherBaseline: {
    cultivator_hand: "Cultivator + hand crew",
    hand_only: "Hand crew only",
    cultivator_plus_spray: "Cultivator + hand crew + blanket spray"
  }
};

function toNumber(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function numberOrZero(value) {
  return Number.isFinite(value) ? value : 0;
}

function safeDivide(value, divisor) {
  if (!divisor) {
    return 0;
  }
  return value / divisor;
}

function weedSpeedFactor(weedPressure) {
  return Math.max(0.45, 1 - Math.max(0, numberOrZero(weedPressure) - 1) * 0.05);
}

function weedFuelFactor(weedPressure) {
  return 1 + numberOrZero(weedPressure) * 0.03;
}

function formatMaybe(value, formatter) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }
  return formatter(value);
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(numberOrZero(value));
}

export function formatNumber(value, digits = 1) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(numberOrZero(value));
}

export function formatPercent(value, digits = 0) {
  return `${formatNumber(value, digits)}%`;
}

function buildLine(label, current, candidate) {
  return {
    label,
    current: numberOrZero(current),
    candidate: numberOrZero(candidate)
  };
}

export function normalizeInputs(rawInputs) {
  const normalized = {
    programType: rawInputs.programType || DEFAULTS.programType,
    technology: rawInputs.technology || DEFAULTS.technology,
    acquisition: rawInputs.acquisition || DEFAULTS.acquisition,
    lettuceBaseline: rawInputs.lettuceBaseline || DEFAULTS.lettuceBaseline,
    otherBaseline: rawInputs.otherBaseline || DEFAULTS.otherBaseline,
    lettuce: {
      acres: toNumber(rawInputs.lettuceAcres),
      weedPressure: toNumber(rawInputs.lettuceWeedPressure),
      laborRate: toNumber(rawInputs.lettuceLaborRate),
      currentCultivatorPasses: toNumber(rawInputs.lettuceCurrentCultivatorPasses),
      currentCultivatorCost: toNumber(rawInputs.lettuceCurrentCultivatorCost),
      currentThinningHours: toNumber(rawInputs.lettuceCurrentThinningHours),
      currentMantisService: toNumber(rawInputs.lettuceCurrentMantisService),
      currentFollowUpHours: toNumber(rawInputs.lettuceCurrentFollowUpHours),
      candidateService: toNumber(rawInputs.lettuceCandidateService),
      machineSpeed: toNumber(rawInputs.lettuceMachineSpeed),
      operatorRate: toNumber(rawInputs.lettuceOperatorRate),
      fuelCost: toNumber(rawInputs.lettuceFuelCost),
      residualDoubles: toNumber(rawInputs.lettuceResidualDoubles),
      residualTrueDoubles: toNumber(rawInputs.lettuceResidualTrueDoubles),
      residualWeeds: toNumber(rawInputs.lettuceResidualWeeds)
    },
    other: {
      acres: toNumber(rawInputs.otherAcres),
      weedPressure: toNumber(rawInputs.otherWeedPressure),
      laborRate: toNumber(rawInputs.otherLaborRate),
      currentCultivatorPasses: toNumber(rawInputs.otherCurrentCultivatorPasses),
      currentCultivatorCost: toNumber(rawInputs.otherCurrentCultivatorCost),
      currentHandHours: toNumber(rawInputs.otherCurrentHandHours),
      candidateService: toNumber(rawInputs.otherCandidateService),
      machineSpeed: toNumber(rawInputs.otherMachineSpeed),
      operatorRate: toNumber(rawInputs.otherOperatorRate),
      fuelCost: toNumber(rawInputs.otherFuelCost),
      residualHours: toNumber(rawInputs.otherResidualHours),
      precisionEnabled: Boolean(rawInputs.otherPrecisionEnabled),
      precisionPasses: toNumber(rawInputs.otherPrecisionPasses),
      blanketCost: toNumber(rawInputs.otherBlanketCost),
      precisionSavingsPct: toNumber(rawInputs.otherPrecisionSavingsPct)
    },
    purchase: {
      purchasePrice: toNumber(rawInputs.purchasePrice),
      machineLifeYears: toNumber(rawInputs.machineLifeYears),
      annualSubscription: toNumber(rawInputs.annualSubscription),
      lettuceModelFee: toNumber(rawInputs.lettuceModelFee),
      otherModelFee: toNumber(rawInputs.otherModelFee)
    }
  };

  normalized.isLettuceActive = normalized.programType !== "other_only";
  normalized.isOtherActive = normalized.programType !== "lettuce_only";
  normalized.other.precisionEnabled =
    normalized.isOtherActive &&
    normalized.technology === "ai_sprayer" &&
    normalized.other.precisionEnabled;

  return normalized;
}

function calculateLettuceProgram(inputs) {
  if (!inputs.isLettuceActive) {
    return {
      currentTotal: 0,
      candidateTotal: 0,
      currentLaborHours: 0,
      candidateLaborHours: 0,
      residualHoursPerAc: null,
      currentCultivatorPasses: 0,
      eliminatedCultivatorPasses: 0,
      lineItems: {
        cultivator: 0,
        thinningAndMantis: 0,
        followUp: 0,
        service: 0,
        operator: 0,
        fuel: 0,
        residualCrew: 0
      }
    };
  }

  const acres = numberOrZero(inputs.lettuce.acres);
  const laborRate = numberOrZero(inputs.lettuce.laborRate);
  const cultivatorCurrent =
    acres *
    numberOrZero(inputs.lettuce.currentCultivatorPasses) *
    numberOrZero(inputs.lettuce.currentCultivatorCost);
  const thinningLabor =
    acres *
    numberOrZero(inputs.lettuce.currentThinningHours) *
    laborRate;
  const mantisService =
    acres *
    numberOrZero(inputs.lettuce.currentMantisService);
  const currentFollowUp =
    acres *
    numberOrZero(inputs.lettuce.currentFollowUpHours) *
    laborRate;

  const currentTotal = cultivatorCurrent + thinningLabor + mantisService + currentFollowUp;
  const currentLaborHours =
    acres *
    (numberOrZero(inputs.lettuce.currentThinningHours) + numberOrZero(inputs.lettuce.currentFollowUpHours));

  const speed = numberOrZero(inputs.lettuce.machineSpeed) * weedSpeedFactor(inputs.lettuce.weedPressure);
  const operatorHours = safeDivide(acres, speed);
  const operatorCost = operatorHours * numberOrZero(inputs.lettuce.operatorRate);
  const fuelCost =
    acres *
    numberOrZero(inputs.lettuce.fuelCost) *
    weedFuelFactor(inputs.lettuce.weedPressure);
  const serviceCost =
    inputs.acquisition === "service"
      ? acres * numberOrZero(inputs.lettuce.candidateService)
      : 0;
  const residualHoursPerAc =
    numberOrZero(inputs.lettuce.residualDoubles) +
    numberOrZero(inputs.lettuce.residualTrueDoubles) +
    numberOrZero(inputs.lettuce.residualWeeds);
  const residualCrewHours = acres * residualHoursPerAc;
  const residualCrewCost = residualCrewHours * laborRate;
  const candidateTotal = serviceCost + operatorCost + fuelCost + residualCrewCost;

  return {
    currentTotal,
    candidateTotal,
    currentLaborHours,
    candidateLaborHours: operatorHours + residualCrewHours,
    residualHoursPerAc,
    currentCultivatorPasses: acres * numberOrZero(inputs.lettuce.currentCultivatorPasses),
    eliminatedCultivatorPasses: acres * numberOrZero(inputs.lettuce.currentCultivatorPasses),
    lineItems: {
      cultivator: cultivatorCurrent,
      thinningAndMantis: thinningLabor + mantisService,
      followUp: currentFollowUp,
      service: serviceCost,
      operator: operatorCost,
      fuel: fuelCost,
      residualCrew: residualCrewCost
    }
  };
}

function calculateOtherProgram(inputs) {
  if (!inputs.isOtherActive) {
    return {
      currentTotal: 0,
      candidateTotal: 0,
      currentLaborHours: 0,
      candidateLaborHours: 0,
      residualHoursPerAc: null,
      currentCultivatorPasses: 0,
      eliminatedCultivatorPasses: 0,
      precisionCurrent: 0,
      precisionCandidate: 0,
      precisionSavings: 0,
      lineItems: {
        cultivator: 0,
        currentCrew: 0,
        service: 0,
        operator: 0,
        fuel: 0,
        residualCrew: 0,
        precisionCurrent: 0,
        precisionCandidate: 0
      }
    };
  }

  const acres = numberOrZero(inputs.other.acres);
  const laborRate = numberOrZero(inputs.other.laborRate);
  const cultivatorCurrent =
    acres *
    numberOrZero(inputs.other.currentCultivatorPasses) *
    numberOrZero(inputs.other.currentCultivatorCost);
  const currentCrewHours =
    acres * numberOrZero(inputs.other.currentHandHours);
  const currentCrewCost = currentCrewHours * laborRate;

  const speed = numberOrZero(inputs.other.machineSpeed) * weedSpeedFactor(inputs.other.weedPressure);
  const operatorHours = safeDivide(acres, speed);
  const operatorCost = operatorHours * numberOrZero(inputs.other.operatorRate);
  const fuelCost =
    acres *
    numberOrZero(inputs.other.fuelCost) *
    weedFuelFactor(inputs.other.weedPressure);
  const serviceCost =
    inputs.acquisition === "service"
      ? acres * numberOrZero(inputs.other.candidateService)
      : 0;
  const residualCrewHours = acres * numberOrZero(inputs.other.residualHours);
  const residualCrewCost = residualCrewHours * laborRate;

  let precisionCurrent = 0;
  let precisionCandidate = 0;
  if (inputs.other.precisionEnabled) {
    precisionCurrent =
      acres *
      numberOrZero(inputs.other.precisionPasses) *
      numberOrZero(inputs.other.blanketCost);
    precisionCandidate =
      precisionCurrent *
      (1 - numberOrZero(inputs.other.precisionSavingsPct) / 100);
  }

  const currentTotal = cultivatorCurrent + currentCrewCost + precisionCurrent;
  const candidateTotal = serviceCost + operatorCost + fuelCost + residualCrewCost + precisionCandidate;

  return {
    currentTotal,
    candidateTotal,
    currentLaborHours: currentCrewHours,
    candidateLaborHours: operatorHours + residualCrewHours,
    residualHoursPerAc: numberOrZero(inputs.other.residualHours),
    currentCultivatorPasses: acres * numberOrZero(inputs.other.currentCultivatorPasses),
    eliminatedCultivatorPasses: acres * numberOrZero(inputs.other.currentCultivatorPasses),
    precisionCurrent,
    precisionCandidate,
    precisionSavings: precisionCurrent - precisionCandidate,
    lineItems: {
      cultivator: cultivatorCurrent,
      currentCrew: currentCrewCost,
      service: serviceCost,
      operator: operatorCost,
      fuel: fuelCost,
      residualCrew: residualCrewCost,
      precisionCurrent,
      precisionCandidate
    }
  };
}

function calculateOwnership(inputs) {
  if (inputs.acquisition !== "purchase") {
    return 0;
  }

  const depreciation = safeDivide(
    numberOrZero(inputs.purchase.purchasePrice),
    numberOrZero(inputs.purchase.machineLifeYears)
  );

  const subscription = numberOrZero(inputs.purchase.annualSubscription);
  const lettuceModelFee = inputs.isLettuceActive ? numberOrZero(inputs.purchase.lettuceModelFee) : 0;
  const otherModelFee = inputs.isOtherActive ? numberOrZero(inputs.purchase.otherModelFee) : 0;

  return depreciation + subscription + lettuceModelFee + otherModelFee;
}

export function calculateScenario(rawInputs) {
  const inputs = normalizeInputs(rawInputs);
  const lettuce = calculateLettuceProgram(inputs);
  const other = calculateOtherProgram(inputs);
  const ownership = calculateOwnership(inputs);

  const totalAcres =
    (inputs.isLettuceActive ? numberOrZero(inputs.lettuce.acres) : 0) +
    (inputs.isOtherActive ? numberOrZero(inputs.other.acres) : 0);
  const currentAnnualCost = lettuce.currentTotal + other.currentTotal;
  const candidateAnnualCost = lettuce.candidateTotal + other.candidateTotal + ownership;
  const annualSavings = currentAnnualCost - candidateAnnualCost;
  const currentCostPerAcre = totalAcres ? currentAnnualCost / totalAcres : 0;
  const candidateCostPerAcre = totalAcres ? candidateAnnualCost / totalAcres : 0;
  const laborHoursSaved =
    (lettuce.currentLaborHours + other.currentLaborHours) -
    (lettuce.candidateLaborHours + other.candidateLaborHours);

  const purchaseBase = numberOrZero(inputs.purchase.purchasePrice);
  const paybackYears =
    inputs.acquisition === "purchase" && annualSavings > 0 && purchaseBase > 0
      ? purchaseBase / annualSavings
      : null;
  const roiPct =
    inputs.acquisition === "purchase" && purchaseBase > 0
      ? (annualSavings / purchaseBase) * 100
      : null;

  const combinedCultivatorPassesAvoided =
    lettuce.eliminatedCultivatorPasses + other.eliminatedCultivatorPasses;

  const followUpMetricLabel = inputs.isLettuceActive
    ? "Lettuce follow-up crew hours/acre"
    : "Other-crop follow-up crew hours/acre";
  const followUpHoursPerAc = inputs.isLettuceActive
    ? lettuce.residualHoursPerAc
    : other.residualHoursPerAc;

  const comparisonRows = [
    buildLine(
      "Cultivator cost",
      lettuce.lineItems.cultivator + other.lineItems.cultivator,
      0
    ),
    buildLine(
      "Current thinning, Mantis, and current hand crew",
      lettuce.lineItems.thinningAndMantis + lettuce.lineItems.followUp + other.lineItems.currentCrew,
      lettuce.lineItems.residualCrew + other.lineItems.residualCrew
    ),
    buildLine(
      "Machine service fees",
      0,
      lettuce.lineItems.service + other.lineItems.service
    ),
    buildLine(
      "Machine operator labor",
      0,
      lettuce.lineItems.operator + other.lineItems.operator
    ),
    buildLine(
      "Fuel and machine wear",
      0,
      lettuce.lineItems.fuel + other.lineItems.fuel
    ),
    buildLine(
      "Precision crop applications",
      other.lineItems.precisionCurrent,
      other.lineItems.precisionCandidate
    ),
    buildLine(
      "Ownership, subscription, and crop models",
      0,
      ownership
    )
  ];

  const crewFreeValue = inputs.isLettuceActive
    ? numberOrZero(followUpHoursPerAc) <= 0.05 ? "Yes" : "No"
    : "N/A";

  const insightParts = [];
  if (annualSavings > 0) {
    insightParts.push("The candidate program is currently cheaper than the current program using the values entered.");
  } else if (annualSavings < 0) {
    insightParts.push("The candidate program is currently more expensive than the current program using the values entered.");
  } else {
    insightParts.push("The two programs currently break even with the values entered.");
  }

  if (inputs.isLettuceActive) {
    insightParts.push(`Lettuce cleanup still requires ${formatNumber(numberOrZero(lettuce.residualHoursPerAc), 2)} hours per acre after the machine pass.`);
  }

  if (inputs.other.precisionEnabled) {
    insightParts.push(`Precision applications save about ${formatCurrency(other.precisionSavings)} per year across the other-crop block.`);
  }

  return {
    selections: {
      programLabel: OPTION_LABELS.programType[inputs.programType],
      technologyLabel: OPTION_LABELS.technology[inputs.technology],
      acquisitionLabel: OPTION_LABELS.acquisition[inputs.acquisition],
      lettuceBaselineLabel: OPTION_LABELS.lettuceBaseline[inputs.lettuceBaseline],
      otherBaselineLabel: OPTION_LABELS.otherBaseline[inputs.otherBaseline]
    },
    inputs,
    currentAnnualCost,
    candidateAnnualCost,
    annualSavings,
    currentCostPerAcre,
    candidateCostPerAcre,
    laborHoursSaved,
    paybackYears,
    roiPct,
    totalAcres,
    followUpMetricLabel,
    followUpHoursPerAc,
    crewFreeValue,
    precisionSavings: other.precisionSavings,
    cultivatorPassesAvoided: combinedCultivatorPassesAvoided,
    comparisonRows,
    insight: insightParts.join(" "),
    display: {
      currentCostPerAcre: formatCurrency(currentCostPerAcre),
      candidateCostPerAcre: formatCurrency(candidateCostPerAcre),
      annualSavings: formatCurrency(annualSavings),
      laborHoursSaved: formatNumber(laborHoursSaved, 1),
      paybackYears: formatMaybe(paybackYears, (value) => `${formatNumber(value, 1)} years`),
      roiPct: formatMaybe(roiPct, (value) => formatPercent(value, 0)),
      followUpMetricLabel,
      followUpHoursPerAc: formatMaybe(followUpHoursPerAc, (value) => formatNumber(value, 2)),
      crewFreeValue,
      precisionSavings: formatCurrency(other.precisionSavings),
      cultivatorPassesAvoided: formatNumber(combinedCultivatorPassesAvoided, 1)
    }
  };
}

export function downloadPdfReport(model) {
  const lines = [
    `${model.selections.programLabel} | ${model.selections.technologyLabel} | ${model.selections.acquisitionLabel}`,
    "",
    "Summary:",
    `Current cost per acre: ${model.display.currentCostPerAcre}`,
    `Candidate cost per acre: ${model.display.candidateCostPerAcre}`,
    `Annual savings: ${model.display.annualSavings}`,
    `Labor hours saved: ${model.display.laborHoursSaved}`,
    `${model.display.followUpMetricLabel}: ${model.display.followUpHoursPerAc}`,
    `Crew-free target: ${model.display.crewFreeValue}`,
    `Precision savings: ${model.display.precisionSavings}`,
    `Cultivator passes avoided: ${model.display.cultivatorPassesAvoided}`,
    `Payback: ${model.display.paybackYears}`,
    `ROI: ${model.display.roiPct}`,
    "",
    "Comparison table:"
  ];

  model.comparisonRows.forEach((row) => {
    lines.push(`${row.label}: current ${formatCurrency(row.current)} | candidate ${formatCurrency(row.candidate)}`);
  });

  lines.push("");
  lines.push("Notes:");
  lines.push(model.insight);

  downloadTextPdf({
    title: "Salinas Valley ROI Scenario Report",
    fileName: "salinas_valley_roi_scenario_report.pdf",
    lines
  });
}
