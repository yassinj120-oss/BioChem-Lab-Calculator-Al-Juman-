
/*
=========================================================
BioChem Lab Calculator
Analysis Database
=========================================================

Purpose:
- Organize laboratory tests by category
- Store units and reference ranges
- Store calculation methods
- Store editable standard/factor values
- Support future BioSystems kit integration

IMPORTANT:
Reference ranges, factors, standards, and calculation
methods must be verified against the specific kit insert,
instrument, laboratory SOP, and local validation.
=========================================================
*/

export const categories = [
  { id: "all", name: "All Tests", icon: "🧪" },
  { id: "renal", name: "Renal Function", icon: "🫘" },
  { id: "liver", name: "Liver Function", icon: "🫀" },
  { id: "lipid", name: "Lipid Profile", icon: "🩸" },
  { id: "glucose", name: "Diabetes", icon: "🍬" },
  { id: "electrolytes", name: "Electrolytes", icon: "⚡" },
  { id: "proteins", name: "Proteins", icon: "🧬" },
  { id: "enzymes", name: "Enzymes", icon: "🔬" },
  { id: "minerals", name: "Minerals", icon: "💎" },
  { id: "special", name: "Special Tests", icon: "🧫" },
  { id: "other", name: "Other Tests", icon: "📋" }
];

export const tests = [

  // =====================================================
  // RENAL FUNCTION
  // =====================================================

  {
    id: "urea",
    name: "Urea",
    category: "renal",
    unit: "mg/dL",
    referenceRange: { male: "15–45", female: "15–45" },
    method: "Urease",
    calculation: "standard",
    standard: 50,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "bun",
    name: "Blood Urea Nitrogen (BUN)",
    category: "renal",
    unit: "mg/dL",
    referenceRange: { male: "7–20", female: "7–20" },
    method: "Urease",
    calculation: "standard",
    standard: null,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "creatinine",
    name: "Creatinine",
    category: "renal",
    unit: "mg/dL",
    referenceRange: { male: "0.7–1.3", female: "0.6–1.1" },
    method: "Jaffe / Enzymatic",
    calculation: "standard",
    standard: 2,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "uric_acid",
    name: "Uric Acid",
    category: "renal",
    unit: "mg/dL",
    referenceRange: { male: "3.5–7.2", female: "2.6–6.0" },
    method: "Uricase",
    calculation: "standard",
    standard: 6,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  // =====================================================
  // LIVER FUNCTION
  // =====================================================

  {
    id: "alt",
    name: "ALT (GPT)",
    category: "liver",
    unit: "U/L",
    referenceRange: { male: "0–41", female: "0–33" },
    method: "IFCC",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "ast",
    name: "AST (GOT)",
    category: "liver",
    unit: "U/L",
    referenceRange: { male: "0–40", female: "0–32" },
    method: "IFCC",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "alp",
    name: "Alkaline Phosphatase (ALP)",
    category: "liver",
    unit: "U/L",
    referenceRange: { male: "40–129", female: "35–104" },
    method: "Colorimetric",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "ggt",
    name: "Gamma-GT (GGT)",
    category: "liver",
    unit: "U/L",
    referenceRange: { male: "10–71", female: "6–42" },
    method: "Colorimetric",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "total_bilirubin",
    name: "Total Bilirubin",
    category: "liver",
    unit: "mg/dL",
    referenceRange: { male: "0.2–1.2", female: "0.2–1.2" },
    method: "Diazo",
    calculation: "standard",
    standard: 2,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "direct_bilirubin",
    name: "Direct Bilirubin",
    category: "liver",
    unit: "mg/dL",
    referenceRange: { male: "0.0–0.3", female: "0.0–0.3" },
    method: "Diazo",
    calculation: "standard",
    standard: 1,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "indirect_bilirubin",
    name: "Indirect Bilirubin",
    category: "liver",
    unit: "mg/dL",
    referenceRange: { male: "0.2–0.9", female: "0.2–0.9" },
    method: "Calculated",
    calculation: "derived",
    derivedFrom: ["total_bilirubin", "direct_bilirubin"],
    formula: "Total Bilirubin - Direct Bilirubin",
    standard: null,
    factor: null,
    editableStandard: false
  },

  // =====================================================
  // LIPID PROFILE
  // =====================================================

  {
    id: "total_cholesterol",
    name: "Total Cholesterol",
    category: "lipid",
    unit: "mg/dL",
    referenceRange: { male: "<200", female: "<200" },
    method: "CHOD-PAP",
    calculation: "standard",
    standard: 200,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "triglycerides",
    name: "Triglycerides",
    category: "lipid",
    unit: "mg/dL",
    referenceRange: { male: "<150", female: "<150" },
    method: "GPO-PAP",
    calculation: "standard",
    standard: 200,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "hdl",
    name: "HDL Cholesterol",
    category: "lipid",
    unit: "mg/dL",
    referenceRange: { male: ">40", female: ">50" },
    method: "Direct",
    calculation: "standard",
    standard: 50,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "ldl",
    name: "LDL Cholesterol",
    category: "lipid",
    unit: "mg/dL",
    referenceRange: { male: "<100", female: "<100" },
    method: "Calculated / Direct",
    calculation: "derived",
    formula: "Friedewald Formula",
    derivedFrom: ["total_cholesterol", "hdl", "triglycerides"],
    standard: null,
    factor: null,
    editableStandard: false
  },

  {
    id: "vldl",
    name: "VLDL Cholesterol",
    category: "lipid",
    unit: "mg/dL",
    referenceRange: { male: "5–40", female: "5–40" },
    method: "Calculated",
    calculation: "derived",
    formula: "Triglycerides / 5",
    derivedFrom: ["triglycerides"],
    standard: null,
    factor: null,
    editableStandard: false
  },

  // =====================================================
  // GLUCOSE / DIABETES
  // =====================================================

  {
    id: "glucose",
    name: "Glucose",
    category: "glucose",
    unit: "mg/dL",
    referenceRange: { male: "70–99", female: "70–99" },
    method: "GOD-PAP",
    calculation: "standard",
    standard: 100,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "fasting_glucose",
    name: "Fasting Blood Glucose (FBG)",
    category: "glucose",
    unit: "mg/dL",
    referenceRange: { male: "70–99", female: "70–99" },
    method: "GOD-PAP",
    calculation: "standard",
    standard: 100,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "random_glucose",
    name: "Random Blood Glucose (RBG)",
    category: "glucose",
    unit: "mg/dL",
    referenceRange: { male: "70–140", female: "70–140" },
    method: "GOD-PAP",
    calculation: "standard",
    standard: 100,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "hba1c",
    name: "HbA1c",
    category: "glucose",
    unit: "%",
    referenceRange: { male: "<5.7", female: "<5.7" },
    method: "HPLC / Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "%",
    factor: null,
    editableStandard: true
  },

  // =====================================================
  // ELECTROLYTES
  // =====================================================

  {
    id: "sodium",
    name: "Sodium (Na)",
    category: "electrolytes",
    unit: "mmol/L",
    referenceRange: { male: "135–145", female: "135–145" },
    method: "ISE",
    calculation: "special",
    standard: null,
    standardUnit: "mmol/L",
    factor: null,
    editableStandard: true
  },

  {
    id: "potassium",
    name: "Potassium (K)",
    category: "electrolytes",
    unit: "mmol/L",
    referenceRange: { male: "3.5–5.1", female: "3.5–5.1" },
    method: "ISE",
    calculation: "special",
    standard: null,
    standardUnit: "mmol/L",
    factor: null,
    editableStandard: true
  },

  {
    id: "chloride",
    name: "Chloride (Cl)",
    category: "electrolytes",
    unit: "mmol/L",
    referenceRange: { male: "98–107", female: "98–107" },
    method: "ISE",
    calculation: "special",
    standard: null,
    standardUnit: "mmol/L",
    factor: null,
    editableStandard: true
  },

  {
    id: "calcium",
    name: "Calcium",
    category: "minerals",
    unit: "mg/dL",
    referenceRange: { male: "8.5–10.5", female: "8.5–10.5" },
    method: "Colorimetric",
    calculation: "standard",
    standard: 10,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "magnesium",
    name: "Magnesium",
    category: "minerals",
    unit: "mg/dL",
    referenceRange: { male: "1.7–2.4", female: "1.7–2.4" },
    method: "Colorimetric",
    calculation: "standard",
    standard: 2,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "phosphorus",
    name: "Phosphorus",
    category: "minerals",
    unit: "mg/dL",
    referenceRange: { male: "2.5–4.5", female: "2.5–4.5" },
    method: "Colorimetric",
    calculation: "standard",
    standard: 4,
    standardUnit: "mg/dL",
    factor: null,
    editableStandard: true
  },

  // =====================================================
  // PROTEINS
  // =====================================================

  {
    id: "total_protein",
    name: "Total Protein",
    category: "proteins",
    unit: "g/dL",
    referenceRange: { male: "6.4–8.3", female: "6.4–8.3" },
    method: "Biuret",
    calculation: "standard",
    standard: 7,
    standardUnit: "g/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "albumin",
    name: "Albumin",
    category: "proteins",
    unit: "g/dL",
    referenceRange: { male: "3.5–5.0", female: "3.5–5.0" },
    method: "BCG",
    calculation: "standard",
    standard: 4,
    standardUnit: "g/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "globulin",
    name: "Globulin",
    category: "proteins",
    unit: "g/dL",
    referenceRange: { male: "2.0–3.5", female: "2.0–3.5" },
    method: "Calculated",
    calculation: "derived",
    formula: "Total Protein - Albumin",
    derivedFrom: ["total_protein", "albumin"],
    standard: null,
    factor: null,
    editableStandard: false
  },

  {
    id: "a_g_ratio",
    name: "Albumin / Globulin Ratio",
    category: "proteins",
    unit: "",
    referenceRange: { male: "1.0–2.2", female: "1.0–2.2" },
    method: "Calculated",
    calculation: "derived",
    formula: "Albumin / Globulin",
    derivedFrom: ["albumin", "globulin"],
    standard: null,
    factor: null,
    editableStandard: false
  },

  // =====================================================
  // ENZYMES
  // =====================================================

  {
    id: "amylase",
    name: "Amylase",
    category: "enzymes",
    unit: "U/L",
    referenceRange: { male: "28–100", female: "28–100" },
    method: "Enzymatic",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "lipase",
    name: "Lipase",
    category: "enzymes",
    unit: "U/L",
    referenceRange: { male: "13–60", female: "13–60" },
    method: "Enzymatic",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "ck",
    name: "Creatine Kinase (CK)",
    category: "enzymes",
    unit: "U/L",
    referenceRange: { male: "39–308", female: "26–192" },
    method: "IFCC",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  {
    id: "ck_mb",
    name: "CK-MB",
    category: "enzymes",
    unit: "U/L",
    referenceRange: { male: "0–25", female: "0–25" },
    method: "Immunoinhibition",
    calculation: "kinetic",
    standard: null,
    standardUnit: null,
    factor: null,
    editableStandard: true
  },

  // =====================================================
  // OTHER / SPECIAL TESTS
  // =====================================================

  {
    id: "crp",
    name: "C-Reactive Protein (CRP)",
    category: "special",
    unit: "mg/L",
    referenceRange: { male: "<5", female: "<5" },
    method: "Latex / Immunoturbidimetry",
    calculation: "standard",
    standard: 10,
    standardUnit: "mg/L",
    factor: null,
    editableStandard: true
  },

  {
    id: "iron",
    name: "Iron",
    category: "special",
    unit: "µg/dL",
    referenceRange: { male: "65–175", female: "50–170" },
    method: "Colorimetric",
    calculation: "standard",
    standard: 100,
    standardUnit: "µg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "tibc",
    name: "Total Iron Binding Capacity (TIBC)",
    category: "special",
    unit: "µg/dL",
    referenceRange: { male: "250–450", female: "250–450" },
    method: "Colorimetric",
    calculation: "standard",
    standard: 350,
    standardUnit: "µg/dL",
    factor: null,
    editableStandard: true
  },

  {
    id: "ferritin",
    name: "Ferritin",
    category: "special",
    unit: "ng/mL",
    referenceRange: { male: "30–400", female: "15–150" },
    method: "Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "ng/mL",
    factor: null,
    editableStandard: true
  },

  {
    id: "vitamin_d",
    name: "Vitamin D (25-OH)",
    category: "special",
    unit: "ng/mL",
    referenceRange: { male: "30–100", female: "30–100" },
    method: "Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "ng/mL",
    factor: null,
    editableStandard: true
  },

  {
    id: "vitamin_b12",
    name: "Vitamin B12",
    category: "special",
    unit: "pg/mL",
    referenceRange: { male: "200–900", female: "200–900" },
    method: "Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "pg/mL",
    factor: null,
    editableStandard: true
  },

  {
    id: "folate",
    name: "Folate",
    category: "special",
    unit: "ng/mL",
    referenceRange: { male: "3–20", female: "3–20" },
    method: "Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "ng/mL",
    factor: null,
    editableStandard: true
  },

  {
    id: "troponin_i",
    name: "Troponin I",
    category: "special",
    unit: "ng/mL",
    referenceRange: { male: "Kit-dependent", female: "Kit-dependent" },
    method: "Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "ng/mL",
    factor: null,
    editableStandard: true
  },

  {
    id: "nt_pro_bnp",
    name: "NT-proBNP",
    category: "special",
    unit: "pg/mL",
    referenceRange: { male: "Kit-dependent", female: "Kit-dependent" },
    method: "Immunoassay",
    calculation: "special",
    standard: null,
    standardUnit: "pg/mL",
    factor: null,
    editableStandard: true
  }

];

// =========================================================
// HELPER FUNCTIONS
// =========================================================

export function getTestById(id) {
  return tests.find(test => test.id === id);
}

export function getTestsByCategory(categoryId) {
  if (categoryId === "all") return tests;

  return tests.filter(test => test.category === categoryId);
}

export function searchTests(searchTerm = "") {
  const term = searchTerm.toLowerCase().trim();

  if (!term) return tests;

  return tests.filter(test =>
    test.name.toLowerCase().includes(term) ||
    test.id.toLowerCase().includes(term) ||
    test.category.toLowerCase().includes(term)
  );
}

export function getCategoryById(categoryId) {
  return categories.find(category => category.id === categoryId);
}
