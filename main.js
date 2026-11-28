/* =========================================================
   BioChem Lab Calculator
   Main Application Controller - Complete Version
   ========================================================= */

import {
  tests,
  categories,
  getTestById,
  getTestsByCategory,
  searchTests
} from "./data.js";

import {
  getCompleteResult,
  calculateDilutedResult,
  formatResult
} from "./calculator.js";

/* =========================================================
   DOM HELPERS
========================================================= */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function getElement(id) {
  return document.getElementById(id);
}

function setText(id, text) {
  const element = getElement(id);
  if (element) element.textContent = text ?? "";
}

function setValue(id, value) {
  const element = getElement(id);
  if (element) element.value = value ?? "";
}

function showElement(element) {
  if (element) element.style.display = "";
}

function hideElement(element) {
  if (element) element.style.display = "none";
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(date) {
  try {
    return new Date(date).toLocaleString("en-US");
  } catch {
    return String(date ?? "");
  }
}

/* =========================================================
   APP STATE
========================================================= */

const STORAGE_KEYS = {
  standards: "biochem_lab_standards",
  history: "biochem_lab_history",
  settings: "biochem_lab_settings",
  currentPage: "biochem_lab_current_page"
};

let selectedTest = null;
let selectedCategory = "all";
let calculationMethod = "standard";
let lastCalculation = null;

let savedStandards = loadStorage(
  STORAGE_KEYS.standards,
  {}
);

let calculationHistory = loadStorage(
  STORAGE_KEYS.history,
  []
);

let appSettings = loadStorage(
  STORAGE_KEYS.settings,
  {
    decimals: 2,
    useBlankCorrection: false
  }
);

/* =========================================================
   STORAGE
========================================================= */

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    return saved
      ? JSON.parse(saved)
      : fallback;

  } catch (error) {
    console.warn("Storage loading error:", error);
    return fallback;
  }
}

function saveStorage(key, data) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(data)
    );

    return true;

  } catch (error) {
    console.error("Storage saving error:", error);
    showNotification(
      "Unable to save data.",
      "error"
    );

    return false;
  }
}

/* =========================================================
   STANDARDS MANAGEMENT
========================================================= */

function getSavedStandard(testId) {
  return savedStandards[testId] || {};
}

function saveTestStandard(testId, data) {
  savedStandards[testId] = {
    ...getSavedStandard(testId),
    ...data,
    updatedAt: new Date().toISOString()
  };

  saveStorage(
    STORAGE_KEYS.standards,
    savedStandards
  );
}

function getTestCalculationSettings(test) {
  const saved = getSavedStandard(test.id);

  return {
    standard:
      saved.standard ??
      test.standard ??
      "",

    standardAbsorbance:
      saved.standardAbsorbance ??
      "",

    factor:
      saved.factor ??
      test.factor ??
      "",

    method:
      saved.method ??
      test.calculation ??
      "standard"
  };
}

/* =========================================================
   PAGE NAVIGATION
========================================================= */

const PAGE_CONFIG = {
  dashboard: {
    id: "dashboardPage",
    title: "Dashboard",
    subtitle: "Laboratory calculation workspace"
  },

  calculator: {
    id: "calculatorPage",
    title: "Calculator",
    subtitle: "Calculate laboratory test results"
  },

  tests: {
    id: "testsPage",
    title: "Test Database",
    subtitle: "Browse and search laboratory tests"
  },

  standards: {
    id: "standardsPage",
    title: "Standards & Factors",
    subtitle: "Manage test standards and calculation factors"
  },

  history: {
    id: "historyPage",
    title: "Calculation History",
    subtitle: "Review previous laboratory calculations"
  },

  dilution: {
    id: "dilutionPage",
    title: "Dilution Calculator",
    subtitle: "Calculate dilution-corrected results"
  },

  units: {
    id: "unitsPage",
    title: "Unit Converter",
    subtitle: "Convert laboratory measurement units"
  },

  "kit-info": {
    id: "kit-infoPage",
    title: "Kit Information",
    subtitle: "Laboratory kit information and notes"
  },

  settings: {
    id: "settingsPage",
    title: "Settings",
    subtitle: "Configure application preferences"
  }
};

function normalizePageName(page) {
  return String(page || "")
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-");
}

function navigateToPage(pageName) {
  const page = normalizePageName(pageName);
  const config = PAGE_CONFIG[page];

  if (!config) {
    console.warn("Unknown page:", pageName);
    return;
  }

  /* Hide all pages */

  Object.values(PAGE_CONFIG).forEach((item) => {
    const section = getElement(item.id);

    if (section) {
      section.style.display = "none";
      section.classList.remove("active");
    }
  });

  /* Show selected page */

  const selectedPageElement =
    getElement(config.id);

  if (!selectedPageElement) {
    console.error(
      "Page element not found:",
      config.id
    );

    return;
  }

  selectedPageElement.style.display = "";
  selectedPageElement.classList.add("active");

  /* Update active navigation */

  $$("[data-page]").forEach((button) => {
    const buttonPage = normalizePageName(
      button.dataset.page
    );

    button.classList.toggle(
      "active",
      buttonPage === page
    );

    button.setAttribute(
      "aria-current",
      buttonPage === page
        ? "page"
        : "false"
    );
  });

  /* Update page headings */

  setText("pageTitle", config.title);
  setText("pageSubtitle", config.subtitle);

  setText("page-title", config.title);
  setText("page-subtitle", config.subtitle);

  /* Save current page */

  try {
    localStorage.setItem(
      STORAGE_KEYS.currentPage,
      page
    );
  } catch (error) {
    console.warn("Page saving error:", error);
  }

  /* Refresh page content */

  if (page === "dashboard") {
    updateDashboard();
  }

  if (page === "history") {
    renderHistory();
  }

  if (page === "calculator") {
    performTestSearch(
      getElement("testSearch")?.value || ""
    );
  }

  if (page === "tests") {
    renderDatabaseTests(
      getElement("databaseSearch")?.value || ""
    );
  }

  if (page === "standards") {
    renderStandardsTable();
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function setupNavigation() {
  $$("[data-page]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();

      const page = button.dataset.page;

      if (page) {
        navigateToPage(page);
      }
    });
  });

  navigateToPage("dashboard");
}

/* =========================================================
   TEST SEARCH
========================================================= */

function renderTestSearchResults(results) {
  const container =
    getElement("testSearchResults") ||
    getElement("testList");

  if (!container) return;

  container.innerHTML = "";

  if (!results || results.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No tests found</p>
      </div>
    `;

    return;
  }

  results.forEach((test) => {
    const item = document.createElement("button");

    item.className = "test-list-item";
    item.type = "button";
    item.dataset.testId = test.id;

    item.innerHTML = `
      <div class="test-item-content">
        <strong>${escapeHTML(test.name)}</strong>
        <small>${escapeHTML(test.category || "")}</small>
      </div>

      <span class="test-item-unit">
        ${escapeHTML(test.unit || "")}
      </span>
    `;

    item.addEventListener("click", () => {
      selectTest(test.id);
    });

    container.appendChild(item);
  });
}

function performTestSearch(query = "") {
  let results;

  if (query.trim()) {
    results = searchTests(query.trim());
  } else if (selectedCategory !== "all") {
    results = getTestsByCategory(selectedCategory);
  } else {
    results = tests;
  }

  renderTestSearchResults(results);
}

/* =========================================================
   CATEGORY FILTER
========================================================= */

function renderCategories() {
  const container =
    getElement("categoryList") ||
    getElement("categories");

  if (!container) return;

  container.innerHTML = "";

  container.appendChild(
    createCategoryButton(
      "all",
      "All Tests",
      tests.length
    )
  );

  categories.forEach((category) => {
    const categoryId =
      typeof category === "string"
        ? category
        : category.id;

    const categoryName =
      typeof category === "string"
        ? category
        : category.name;

    const count = tests.filter(
      (test) => test.category === categoryId
    ).length;

    container.appendChild(
      createCategoryButton(
        categoryId,
        categoryName,
        count
      )
    );
  });
}

function createCategoryButton(id, name, count) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "category-button";
  button.dataset.category = id;

  if (id === selectedCategory) {
    button.classList.add("active");
  }

  button.innerHTML = `
    <span>${escapeHTML(name)}</span>
    <span class="category-count">${count}</span>
  `;

  button.addEventListener("click", () => {
    selectedCategory = id;

    $$(".category-button").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    performTestSearch(
      getElement("testSearch")?.value || ""
    );
  });

  return button;
}

/* =========================================================
   SELECT TEST
========================================================= */

export function selectTest(testId) {
  const test = getTestById(testId);

  if (!test) {
    showNotification(
      "Test not found.",
      "error"
    );

    return;
  }

  selectedTest = test;

  renderSelectedTest(test);
  resetCalculationResult();

  const saved =
    getTestCalculationSettings(test);

  calculationMethod =
    saved.method ||
    test.calculation ||
    "standard";

  updateCalculationMethodUI();
  loadTestSettings(test);
  highlightSelectedTest(testId);

  showNotification(
    `${test.name} selected`,
    "success"
  );
}

function highlightSelectedTest(testId) {
  $$(".test-list-item").forEach((item) => {
    item.classList.remove("selected");

    if (item.dataset.testId === testId) {
      item.classList.add("selected");
    }
  });
}

function renderSelectedTest(test) {
  setText("selectedTestName", test.name);
  setText("selectedTestCategory", test.category || "");
  setText("selectedTestUnit", test.unit || "");
  setText(
    "selectedTestReference",
    test.referenceRange || "N/A"
  );
  setText(
    "selectedTestMethod",
    test.method || "N/A"
  );

  const panel = getElement("calculationPanel");

  if (panel) {
    panel.classList.remove("empty");
    panel.classList.add("active");
  }

  const selectedName =
    getElement("selectedTestName");

  if (selectedName) {
    selectedName.style.display = "";
  }
}

/* =========================================================
   LOAD TEST SETTINGS
========================================================= */

function loadTestSettings(test) {
  const settings =
    getTestCalculationSettings(test);

  setValue(
    "standardConcentration",
    settings.standard
  );

  setValue(
    "standardAbsorbance",
    settings.standardAbsorbance
  );

  setValue(
    "factorValue",
    settings.factor
  );

  setValue(
    "kineticFactor",
    settings.factor
  );

  setValue(
    "calculationMethod",
    settings.method
  );

  setValue("blankValue", "");
  setValue("sampleAbsorbance", "");
  setValue("absorbance1", "");
  setValue("absorbance2", "");
  setValue("timeMinutes", "");

  const useBlank =
    getElement("useBlankCorrection");

  if (useBlank) {
    useBlank.checked =
      Boolean(appSettings.useBlankCorrection);
  }

  updateCalculationMethodUI();
}

/* =========================================================
   CALCULATION METHOD UI
========================================================= */

function updateCalculationMethodUI() {
  const standardSection =
    getElement("standardMethodSection");

  const factorSection =
    getElement("factorMethodSection");

  const kineticSection =
    getElement("kineticMethodSection");

  hideElement(standardSection);
  hideElement(factorSection);
  hideElement(kineticSection);

  if (calculationMethod === "standard") {
    showElement(standardSection);
  }

  if (calculationMethod === "factor") {
    showElement(factorSection);
  }

  if (calculationMethod === "kinetic") {
    showElement(kineticSection);
  }

  setValue(
    "calculationMethod",
    calculationMethod
  );
}

/* =========================================================
   CALCULATE
========================================================= */

function calculateCurrentTest() {
  if (!selectedTest) {
    showNotification(
      "Please select a test first.",
      "error"
    );

    return;
  }

  try {
    const useBlankCorrection =
      Boolean(
        getElement("useBlankCorrection")?.checked
      );

    const blank =
      getElement("blankValue")?.value || 0;

    let inputs = {};

    /* STANDARD METHOD */

    if (calculationMethod === "standard") {
      inputs = {
        sampleAbsorbance:
          getElement("sampleAbsorbance")?.value,

        standardAbsorbance:
          getElement("standardAbsorbance")?.value,

        standardConcentration:
          getElement("standardConcentration")?.value,

        sampleBlank: blank,

        standardBlank:
          getElement("standardBlank")?.value || 0,

        useBlankCorrection
      };
    }

    /* FACTOR METHOD */

    if (calculationMethod === "factor") {
      inputs = {
        absorbance:
          getElement("sampleAbsorbance")?.value,

        factor:
          getElement("factorValue")?.value,

        blank,

        useBlankCorrection
      };
    }

    /* KINETIC METHOD */

    if (calculationMethod === "kinetic") {
      inputs = {
        absorbance1:
          getElement("absorbance1")?.value,

        absorbance2:
          getElement("absorbance2")?.value,

        timeMinutes:
          getElement("timeMinutes")?.value,

        factor:
          getElement("kineticFactor")?.value ||
          getElement("factorValue")?.value,

        blank,

        useBlankCorrection,

        direction:
          getElement("kineticDirection")?.value ||
          "increase"
      };
    }

    const result = getCompleteResult({
      method: calculationMethod,
      inputs,
      referenceRange:
        selectedTest.referenceRange,
      decimals:
        appSettings.decimals
    });

    lastCalculation = result;

    displayCalculationResult(result);

    saveCalculationToHistory(
      result,
      inputs
    );

    showNotification(
      "Calculation completed.",
      "success"
    );

  } catch (error) {
    showNotification(
      error.message || "Calculation error.",
      "error"
    );
  }
}

/* =========================================================
   DISPLAY RESULT
========================================================= */

function displayCalculationResult(result) {
  setText(
    "resultValue",
    result.formattedResult
  );

  setText(
    "resultUnit",
    selectedTest?.unit || ""
  );

  setText(
    "resultReference",
    result.referenceRange || "N/A"
  );

  setText(
    "resultFormula",
    result.formula || ""
  );

  const statusElement =
    getElement("resultStatus");

  if (statusElement) {
    statusElement.textContent =
      result.evaluation.label;

    statusElement.className =
      `result-status ${result.evaluation.status}`;
  }

  const resultPanel =
    getElement("resultPanel");

  if (resultPanel) {
    resultPanel.classList.add("show");
    showElement(resultPanel);
  }
}

function resetCalculationResult() {
  setText("resultValue", "--");
  setText("resultUnit", "");
  setText("resultReference", "");
  setText("resultFormula", "");

  const statusElement =
    getElement("resultStatus");

  if (statusElement) {
    statusElement.textContent = "";
    statusElement.className = "result-status";
  }

  hideElement(
    getElement("resultPanel")
  );
}

/* =========================================================
   SAVE TEST SETTINGS
========================================================= */

function saveCurrentTestSettings() {
  if (!selectedTest) {
    showNotification(
      "Select a test first.",
      "error"
    );

    return;
  }

  const settings = {
    standard:
      getElement("standardConcentration")?.value || "",

    standardAbsorbance:
      getElement("standardAbsorbance")?.value || "",

    factor:
      getElement("factorValue")?.value ||
      getElement("kineticFactor")?.value ||
      "",

    method:
      calculationMethod
  };

  saveTestStandard(
    selectedTest.id,
    settings
  );

  renderStandardsTable();
  updateDashboard();

  showNotification(
    "Test settings saved.",
    "success"
  );
}

/* =========================================================
   HISTORY
========================================================= */

function saveCalculationToHistory(result, inputs) {
  if (!selectedTest) return;

  const record = {
    id:
      typeof crypto !== "undefined" &&
      crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),

    testId: selectedTest.id,
    testName: selectedTest.name,
    category: selectedTest.category,

    result: result.result,
    formattedResult:
      result.formattedResult,

    unit: selectedTest.unit,

    referenceRange:
      selectedTest.referenceRange,

    status:
      result.evaluation.status,

    method: calculationMethod,
    formula: result.formula,
    inputs,

    date: new Date().toISOString()
  };

  calculationHistory.unshift(record);

  if (calculationHistory.length > 500) {
    calculationHistory =
      calculationHistory.slice(0, 500);
  }

  saveStorage(
    STORAGE_KEYS.history,
    calculationHistory
  );

  renderHistory();
  updateDashboard();
}

function renderHistory() {
  const container =
    getElement("historyList");

  if (!container) return;

  container.innerHTML = "";

  if (!calculationHistory.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No calculation history yet.</p>
      </div>
    `;

    return;
  }

  calculationHistory.forEach((record) => {
    const item =
      document.createElement("div");

    item.className = "history-item";

    item.innerHTML = `
      <div class="history-info">
        <strong>
          ${escapeHTML(record.testName)}
        </strong>

        <small>
          ${escapeHTML(formatDate(record.date))}
        </small>
      </div>

      <div class="history-result">
        <strong>
          ${escapeHTML(record.formattedResult)}
        </strong>

        <span>
          ${escapeHTML(record.unit || "")}
        </span>
      </div>

      <span class="history-status ${escapeHTML(record.status)}">
        ${escapeHTML(
          String(record.status || "").toUpperCase()
        )}
      </span>
    `;

    container.appendChild(item);
  });
}

function clearHistory() {
  if (
    !confirm(
      "Clear all calculation history?"
    )
  ) {
    return;
  }

  calculationHistory = [];

  saveStorage(
    STORAGE_KEYS.history,
    calculationHistory
  );

  renderHistory();
  updateDashboard();

  showNotification(
    "History cleared.",
    "success"
  );
}

/* =========================================================
   HISTORY SEARCH
========================================================= */

function searchHistory(query = "") {
  const container =
    getElement("historyList");

  if (!container) return;

  const filtered = calculationHistory.filter(
    (record) => {
      const text = [
        record.testName,
        record.category,
        record.formattedResult,
        record.unit,
        record.status
      ]
        .join(" ")
        .toLowerCase();

      return text.includes(
        query.toLowerCase().trim()
      );
    }
  );

  container.innerHTML = "";

  if (!filtered.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No matching history found.</p>
      </div>
    `;

    return;
  }

  filtered.forEach((record) => {
    const item =
      document.createElement("div");

    item.className = "history-item";

    item.innerHTML = `
      <div class="history-info">
        <strong>${escapeHTML(record.testName)}</strong>
        <small>${escapeHTML(formatDate(record.date))}</small>
      </div>

      <div class="history-result">
        <strong>${escapeHTML(record.formattedResult)}</strong>
        <span>${escapeHTML(record.unit || "")}</span>
      </div>

      <span class="history-status ${escapeHTML(record.status)}">
        ${escapeHTML(String(record.status || "").toUpperCase())}
      </span>
    `;

    container.appendChild(item);
  });
}

/* =========================================================
   DASHBOARD
========================================================= */

function updateDashboard() {
  setText(
    "totalTestsCount",
    tests.length
  );

  setText(
    "totalCalculationsCount",
    calculationHistory.length
  );

  const configuredCount =
    Object.keys(savedStandards).filter(
      (testId) => {
        const settings =
          savedStandards[testId];

        return settings &&
          (
            settings.standard !== "" ||
            settings.factor !== "" ||
            settings.standardAbsorbance !== ""
          );
      }
    ).length;

  setText(
    "configuredTestsCount",
    configuredCount
  );

  setText(
    "recentActivityCount",
    calculationHistory.length
  );

  const recentContainer =
    getElement("dashboardRecentHistory");

  if (!recentContainer) return;

  recentContainer.innerHTML = "";

  const recentRecords =
    calculationHistory.slice(0, 5);

  if (!recentRecords.length) {
    recentContainer.innerHTML = `
      <div class="empty-state">
        <p>No recent calculations</p>
      </div>
    `;

    return;
  }

  recentRecords.forEach((record) => {
    const item =
      document.createElement("div");

    item.className = "history-item";

    item.innerHTML = `
      <div class="history-info">
        <strong>${escapeHTML(record.testName)}</strong>
        <small>${escapeHTML(formatDate(record.date))}</small>
      </div>

      <div class="history-result">
        <strong>${escapeHTML(record.formattedResult)}</strong>
        <span>${escapeHTML(record.unit || "")}</span>
      </div>
    `;

    recentContainer.appendChild(item);
  });
}

/* =========================================================
   STANDARDS TABLE
========================================================= */

function renderStandardsTable(query = "") {
  const container =
    getElement("standardsTableBody");

  if (!container) return;

  container.innerHTML = "";

  const configuredTests =
    tests.filter((test) => {
      const settings =
        getSavedStandard(test.id);

      return settings &&
        (
          settings.standard !== "" ||
          settings.standardAbsorbance !== "" ||
          settings.factor !== ""
        );
    });

  const filtered =
    configuredTests.filter((test) => {
      const searchText = [
        test.name,
        test.category,
        test.unit
      ]
        .join(" ")
        .toLowerCase();

      return searchText.includes(
        query.toLowerCase().trim()
      );
    });

  if (!filtered.length) {
    container.innerHTML = `
      <tr>
        <td colspan="6">
          No configured tests found.
        </td>
      </tr>
    `;

    return;
  }

  filtered.forEach((test) => {
    const settings =
      getSavedStandard(test.id);

    const row =
      document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHTML(test.name)}</td>
      <td>${escapeHTML(test.category || "")}</td>
      <td>${escapeHTML(settings.standard || "-")}</td>
      <td>${escapeHTML(settings.standardAbsorbance || "-")}</td>
      <td>${escapeHTML(settings.factor || "-")}</td>
      <td>${escapeHTML(settings.method || "-")}</td>
    `;

    container.appendChild(row);
  });
}

/* =========================================================
   TEST DATABASE
========================================================= */

function renderDatabaseTests(query = "") {
  const container =
    getElement("databaseTestList");

  if (!container) return;

  container.innerHTML = "";

  let filteredTests = tests;

  if (query.trim()) {
    filteredTests =
      searchTests(query.trim());
  }

  if (!filteredTests.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No tests found.</p>
      </div>
    `;

    return;
  }

  filteredTests.forEach((test) => {
    const item =
      document.createElement("div");

    item.className = "database-test-item";

    item.innerHTML = `
      <div>
        <strong>${escapeHTML(test.name)}</strong>
        <small>${escapeHTML(test.category || "")}</small>
      </div>

      <div>
        <span>${escapeHTML(test.unit || "")}</span>
        <small>${escapeHTML(test.referenceRange || "")}</small>
      </div>

      <button
        type="button"
        class="database-select-button"
        data-test-id="${escapeHTML(test.id)}"
      >
        Select
      </button>
    `;

    const selectButton =
      item.querySelector(
        ".database-select-button"
      );

    selectButton?.addEventListener(
      "click",
      () => {
        selectTest(test.id);
        navigateToPage("calculator");
      }
    );

    container.appendChild(item);
  });
}

/* =========================================================
   DILUTION CALCULATOR
========================================================= */

function runDilutionCalculation() {
  try {
    const result =
      calculateDilutedResult({
        measuredResult:
          getElement("dilutionMeasuredResult")?.value,

        dilutionFactor:
          getElement("dilutionFactor")?.value || 1
      });

    setText(
      "dilutionResult",
      formatResult(
        result.result,
        appSettings.decimals
      )
    );

    showElement(
      getElement("dilutionResultPanel")
    );

  } catch (error) {
    showNotification(
      error.message,
      "error"
    );
  }
}

/* =========================================================
   SETTINGS
========================================================= */

function saveAppSettings() {
  const decimals =
    Number(
      getElement("decimalPlaces")?.value || 2
    );

  const useBlank =
    Boolean(
      getElement("settingsBlankCorrection")?.checked
    ) ||
    Boolean(
      getElement("useBlankCorrection")?.checked
    );

  appSettings = {
    ...appSettings,
    decimals,
    useBlankCorrection: useBlank
  };

  saveStorage(
    STORAGE_KEYS.settings,
    appSettings
  );

  showNotification(
    "Settings saved.",
    "success"
  );
}

/* =========================================================
   NOTIFICATIONS
========================================================= */

function showNotification(
  message,
  type = "info"
) {
  let container =
    getElement("notificationContainer");

  if (!container) {
    container =
      document.createElement("div");

    container.id =
      "notificationContainer";

    document.body.appendChild(container);
  }

  const notification =
    document.createElement("div");

  notification.className =
    `notification ${type}`;

  notification.textContent =
    message;

  container.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3500);
}

/* =========================================================
   EVENT LISTENERS
========================================================= */

function setupEventListeners() {
  /* Navigation */

  setupNavigation();

  /* Test search */

  const searchInput =
    getElement("testSearch");

  if (searchInput) {
    searchInput.addEventListener(
      "input",
      (event) => {
        performTestSearch(
          event.target.value
        );
      }
    );
  }

  /* Database search */

  const databaseSearch =
    getElement("databaseSearch");

  if (databaseSearch) {
    databaseSearch.addEventListener(
      "input",
      (event) => {
        renderDatabaseTests(
          event.target.value
        );
      }
    );
  }

  /* Standards search */

  const standardsSearch =
    getElement("standardsSearch");

  if (standardsSearch) {
    standardsSearch.addEventListener(
      "input",
      (event) => {
        renderStandardsTable(
          event.target.value
        );
      }
    );
  }

  /* History search */

  const historySearch =
    getElement("historySearch");

  if (historySearch) {
    historySearch.addEventListener(
      "input",
      (event) => {
        searchHistory(
          event.target.value
        );
      }
    );
  }

  /* Calculation method */

  const methodSelector =
    getElement("calculationMethod");

  if (methodSelector) {
    methodSelector.addEventListener(
      "change",
      (event) => {
        calculationMethod =
          event.target.value;

        updateCalculationMethodUI();
      }
    );
  }

  /* Calculate */

  const calculateButton =
    getElement("calculateButton");

  if (calculateButton) {
    calculateButton.addEventListener(
      "click",
      calculateCurrentTest
    );
  }

  /* Save test settings */

  const saveSettingsButton =
    getElement("saveTestSettings");

  if (saveSettingsButton) {
    saveSettingsButton.addEventListener(
      "click",
      saveCurrentTestSettings
    );
  }

  /* Clear history */

  const clearHistoryButton =
    getElement("clearHistory");

  if (clearHistoryButton) {
    clearHistoryButton.addEventListener(
      "click",
      clearHistory
    );
  }

  /* Dilution calculator */

  const dilutionButton =
    getElement("calculateDilutionButton");

  if (dilutionButton) {
    dilutionButton.addEventListener(
      "click",
      runDilutionCalculation
    );
  }

  /* App settings */

  const settingsButton =
    getElement("saveAppSettings");

  if (settingsButton) {
    settingsButton.addEventListener(
      "click",
      saveAppSettings
    );
  }

  /* Blank correction */

  const blankCorrection =
    getElement("useBlankCorrection");

  if (blankCorrection) {
    blankCorrection.addEventListener(
      "change",
      () => {
        appSettings.useBlankCorrection =
          blankCorrection.checked;

        saveStorage(
          STORAGE_KEYS.settings,
          appSettings
        );
      }
    );
  }
}

/* =========================================================
   APP INITIALIZATION
========================================================= */

function initializeApp() {
  console.log(
    "BioChem Lab Calculator initializing..."
  );

  renderCategories();
  performTestSearch();
  renderHistory();
  renderStandardsTable();
  renderDatabaseTests();

  setupEventListeners();
  updateDashboard();

  /* Load settings */

  const decimalInput =
    getElement("decimalPlaces");

  if (decimalInput) {
    decimalInput.value =
      appSettings.decimals;
  }

  const settingsBlank =
    getElement("settingsBlankCorrection");

  if (settingsBlank) {
    settingsBlank.checked =
      Boolean(appSettings.useBlankCorrection);
  }

  /* Restore last page if possible */

  let savedPage = "dashboard";

  try {
    savedPage =
      localStorage.getItem(
        STORAGE_KEYS.currentPage
      ) || "dashboard";
  } catch {
    savedPage = "dashboard";
  }

  if (PAGE_CONFIG[savedPage]) {
    navigateToPage(savedPage);
  } else {
    navigateToPage("dashboard");
  }

  console.log(
    "BioChem Lab Calculator ready."
  );
}

/* =========================================================
   START APPLICATION
========================================================= */

document.addEventListener(
  "DOMContentLoaded",
  initializeApp
);
