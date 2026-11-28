/* =========================================================
   BioChem Lab Calculator
   Calculation Engine
   ========================================================= */

/**
 * Validate numeric input
 */
export function toNumber(value, fieldName = "Value") {
  const number = Number(value);

  if (value === "" || value === null || value === undefined) {
    throw new Error(`${fieldName} is required.`);
  }

  if (!Number.isFinite(number)) {
    throw new Error(`${fieldName} must be a valid number.`);
  }

  return number;
}

/**
 * Optional blank correction
 * Corrected Absorbance = Absorbance - Blank
 */
export function correctAbsorbance(absorbance, blank = 0) {
  const abs = toNumber(absorbance, "Absorbance");
  const blankValue = toNumber(blank, "Blank");

  return abs - blankValue;
}

/**
 * Standard Method
 *
 * Result = (Sample Absorbance / Standard Absorbance)
 *          × Standard Concentration
 *
 * Blank correction is optional and must be enabled
 * only when appropriate for the kit method.
 */
export function calculateByStandard({
  sampleAbsorbance,
  standardAbsorbance,
  standardConcentration,
  sampleBlank = 0,
  standardBlank = 0,
  useBlankCorrection = false
}) {
  let sampleAbs = toNumber(
    sampleAbsorbance,
    "Sample Absorbance"
  );

  let standardAbs = toNumber(
    standardAbsorbance,
    "Standard Absorbance"
  );

  const standardConc = toNumber(
    standardConcentration,
    "Standard Concentration"
  );

  if (standardAbs === 0) {
    throw new Error("Standard Absorbance cannot be zero.");
  }

  if (useBlankCorrection) {
    sampleAbs = correctAbsorbance(sampleAbs, sampleBlank);
    standardAbs = correctAbsorbance(standardAbs, standardBlank);

    if (standardAbs === 0) {
      throw new Error(
        "Corrected Standard Absorbance cannot be zero."
      );
    }
  }

  const result = (sampleAbs / standardAbs) * standardConc;

  return {
    result,
    formula: "Sample Absorbance / Standard Absorbance × Standard Concentration",
    details: {
      sampleAbsorbance: sampleAbs,
      standardAbsorbance: standardAbs,
      standardConcentration: standardConc
    }
  };
}

/**
 * Factor Method
 *
 * Result = Absorbance × Factor
 */
export function calculateByFactor({
  absorbance,
  factor,
  blank = 0,
  useBlankCorrection = false
}) {
  let abs = toNumber(absorbance, "Absorbance");
  const factorValue = toNumber(factor, "Factor");

  if (useBlankCorrection) {
    abs = correctAbsorbance(abs, blank);
  }

  const result = abs * factorValue;

  return {
    result,
    formula: "Absorbance × Factor",
    details: {
      absorbance: abs,
      factor: factorValue
    }
  };
}

/**
 * Kinetic Method
 *
 * Delta Absorbance / Minute × Factor
 */
export function calculateKinetic({
  absorbance1,
  absorbance2,
  timeMinutes,
  factor,
  blank = 0,
  useBlankCorrection = false,
  direction = "increase"
}) {
  let abs1 = toNumber(absorbance1, "Absorbance 1");
  let abs2 = toNumber(absorbance2, "Absorbance 2");

  const time = toNumber(timeMinutes, "Time");
  const factorValue = toNumber(factor, "Factor");

  if (time <= 0) {
    throw new Error("Time must be greater than zero.");
  }

  if (useBlankCorrection) {
    abs1 = correctAbsorbance(abs1, blank);
    abs2 = correctAbsorbance(abs2, blank);
  }

  let deltaAbs = abs2 - abs1;

  if (direction === "decrease") {
    deltaAbs = abs1 - abs2;
  }

  const deltaPerMinute = deltaAbs / time;
  const result = deltaPerMinute * factorValue;

  return {
    result,
    formula: "ΔAbsorbance / Minute × Factor",
    details: {
      absorbance1: abs1,
      absorbance2: abs2,
      deltaAbsorbance: deltaAbs,
      timeMinutes: time,
      deltaPerMinute,
      factor: factorValue,
      direction
    }
  };
}

/**
 * Dilution Calculator
 *
 * C1 × V1 = C2 × V2
 *
 * Calculates the required volume of stock solution.
 */
export function calculateDilution({
  stockConcentration,
  finalConcentration,
  finalVolume
}) {
  const c1 = toNumber(stockConcentration, "Stock Concentration");
  const c2 = toNumber(finalConcentration, "Final Concentration");
  const v2 = toNumber(finalVolume, "Final Volume");

  if (c1 <= 0) {
    throw new Error("Stock concentration must be greater than zero.");
  }

  if (c2 < 0 || v2 <= 0) {
    throw new Error("Final concentration/volume is invalid.");
  }

  if (c2 > c1) {
    throw new Error(
      "Final concentration cannot be higher than stock concentration."
    );
  }

  const stockVolume = (c2 * v2) / c1;
  const diluentVolume = v2 - stockVolume;

  return {
    stockVolume,
    diluentVolume,
    finalVolume: v2,
    formula: "C1 × V1 = C2 × V2"
  };
}

/**
 * Calculate concentration after dilution
 */
export function calculateDilutedResult({
  measuredResult,
  dilutionFactor = 1
}) {
  const result = toNumber(measuredResult, "Measured Result");
  const dilution = toNumber(dilutionFactor, "Dilution Factor");

  if (dilution <= 0) {
    throw new Error("Dilution factor must be greater than zero.");
  }

  return {
    result: result * dilution,
    formula: "Measured Result × Dilution Factor",
    details: {
      measuredResult: result,
      dilutionFactor: dilution
    }
  };
}

/**
 * Common unit conversions
 *
 * These conversions are mathematical conversions only.
 */
const conversionFactors = {
  glucose: {
    "mg/dL_to_mmol/L": 0.0555,
    "mmol/L_to_mg/dL": 18.018
  },

  cholesterol: {
    "mg/dL_to_mmol/L": 0.02586,
    "mmol/L_to_mg/dL": 38.67
  },

  triglycerides: {
    "mg/dL_to_mmol/L": 0.01129,
    "mmol/L_to_mg/dL": 88.57
  },

  urea: {
    "mg/dL_to_mmol/L": 0.1665,
    "mmol/L_to_mg/dL": 6.006
  },

  creatinine: {
    "mg/dL_to_umol/L": 88.4,
    "umol/L_to_mg/dL": 0.01131
  },

  uricAcid: {
    "mg/dL_to_umol/L": 59.48,
    "umol/L_to_mg/dL": 0.01681
  }
};

/**
 * Unit Conversion
 */
export function convertUnit({
  test,
  value,
  conversion
}) {
  const input = toNumber(value, "Value");

  const testConversions = conversionFactors[test];

  if (!testConversions || !testConversions[conversion]) {
    throw new Error("Unsupported conversion.");
  }

  return {
    result: input * testConversions[conversion],
    conversion,
    originalValue: input
  };
}

/**
 * General calculation dispatcher
 *
 * method:
 * - standard
 * - factor
 * - kinetic
 */
export function calculateTest(method, inputs) {
  switch (method) {
    case "standard":
      return calculateByStandard(inputs);

    case "factor":
      return calculateByFactor(inputs);

    case "kinetic":
      return calculateKinetic(inputs);

    default:
      throw new Error(
        `Calculation method "${method}" is not supported.`
      );
  }
}

/**
 * Format result for display
 */
export function formatResult(value, decimals = 2) {
  const number = toNumber(value, "Result");

  return number.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Compare result with reference range
 *
 * Reference range examples:
 * "70-110"
 * "0.6-1.2"
 */
export function evaluateReferenceRange(
  result,
  referenceRange
) {
  const value = toNumber(result, "Result");

  if (!referenceRange || referenceRange === "N/A") {
    return {
      status: "unknown",
      label: "No Reference Range"
    };
  }

  const match = String(referenceRange)
    .match(/(-?\d+\.?\d*)\s*[-–]\s*(-?\d+\.?\d*)/);

  if (!match) {
    return {
      status: "unknown",
      label: "Reference Range Not Recognized"
    };
  }

  const lower = Number(match[1]);
  const upper = Number(match[2]);

  if (value < lower) {
    return {
      status: "low",
      label: "LOW",
      lower,
      upper
    };
  }

  if (value > upper) {
    return {
      status: "high",
      label: "HIGH",
      lower,
      upper
    };
  }

  return {
    status: "normal",
    label: "NORMAL",
    lower,
    upper
  };
}

/**
 * Complete calculation result
 */
export function getCompleteResult({
  method,
  inputs,
  referenceRange,
  decimals = 2
}) {
  const calculation = calculateTest(method, inputs);

  const evaluation = evaluateReferenceRange(
    calculation.result,
    referenceRange
  );

  return {
    result: calculation.result,
    formattedResult: formatResult(
      calculation.result,
      decimals
    ),
    formula: calculation.formula,
    details: calculation.details,
    referenceRange,
    evaluation
  };
}
