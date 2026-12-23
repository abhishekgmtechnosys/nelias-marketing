/**
 * check-home-content.mjs
 * Validates Home & Pricing page parity, module rules, absence of hard-coded FCFA amounts,
 * key parity between en and fr namespaces, and absence of internal grid notes.
 *
 * Usage: node scripts/check-home-content.mjs
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  getHomePricing,
  MODULES_INCLUDED,
  EXTRA_MODULE_MONTHLY,
  INDUSTRY_PACK_MONTHLY,
  extraModulesCost,
  composeMonthly,
  exampleStart,
} from "../src/data/home-pricing.js";
import { optionalCharges } from "../src/data/pricing-catalog.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const projectRoot = join(__dirname, "..");

let failures = 0;

function ok(msg) {
  console.log(`OK: ${msg}`);
}

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures++;
}

console.log("=== CHECK HOME CONTENT SUITE ===\n");

// 1. Assert catalog figures equal the figures of the pricing grid V3.1 of 27 November 2026
console.log("--- 1. Pricing Grid V3.1 Figure Comparison ---");
// figures of the pricing grid V3.1 of 27 November 2026
const expectedDocumentFigures = {
  solo: {
    monthly: 20000,
    annual: 200000,
    users: 1,
    legalEntities: 1,
    storageGb: 10,
  },
  start: {
    monthly: 49000,
    annual: 490000,
    users: 5,
    legalEntities: 1,
    storageGb: 10,
  },
  business: {
    monthly: 129000,
    annual: 1290000,
    users: 15,
    legalEntities: 1,
    storageGb: 25,
  },
  professional: {
    monthly: 249000,
    annual: 2490000,
    users: 40,
    legalEntities: 2,
    storageGb: 50,
  },
};

const homePricing = getHomePricing();

for (const planId of ["solo", "start", "business", "professional"]) {
  const actual = homePricing.plans[planId];
  const expected = expectedDocumentFigures[planId];

  for (const field of ["monthly", "annual", "users", "legalEntities", "storageGb"]) {
    if (actual[field] === expected[field]) {
      ok(`Plan ${planId.toUpperCase()} ${field} matches expected ${expected[field]}`);
    } else {
      fail(
        `Plan ${planId.toUpperCase()} ${field}: expected ${expected[field]}, got ${actual[field]}`,
      );
    }
  }
}

// Check that each annual plan price equals 10 × its monthly price
// figures of the pricing grid V3.1 of 27 November 2026
for (const planId of ["solo", "start", "business", "professional"]) {
  const p = homePricing.plans[planId];
  if (p.annual === p.monthly * 10) {
    ok(
      `Plan ${planId.toUpperCase()} annual price (${p.annual}) equals 10 × monthly (${p.monthly})`,
    );
  } else {
    fail(
      `Plan ${planId.toUpperCase()} annual price (${p.annual}) != 10 × monthly (${p.monthly * 10})`,
    );
  }
}

// 2. Assert MODULES_INCLUDED is 4, 6, 8, 14 and extra module is 10000
console.log("\n--- 2. Modules Included & Extra Module ---");
// figures of the pricing grid V3.1 of 27 November 2026
if (
  MODULES_INCLUDED.solo === 4 &&
  MODULES_INCLUDED.start === 6 &&
  MODULES_INCLUDED.business === 8 &&
  MODULES_INCLUDED.professional === 14
) {
  ok("MODULES_INCLUDED matches { solo: 4, start: 6, business: 8, professional: 14 }");
} else {
  fail(`MODULES_INCLUDED mismatch: ${JSON.stringify(MODULES_INCLUDED)}`);
}

if (EXTRA_MODULE_MONTHLY === 10000) {
  ok("EXTRA_MODULE_MONTHLY equals 10,000 FCFA");
} else {
  fail(`EXTRA_MODULE_MONTHLY expected 10000, got ${EXTRA_MODULE_MONTHLY}`);
}

// Check catalog extension amounts equal 5000, 20000, 35000, 25000, industryPack = 50000
// figures of the pricing grid V3.1 of 27 November 2026
if (INDUSTRY_PACK_MONTHLY === 50000) {
  ok("INDUSTRY_PACK_MONTHLY equals 50,000 FCFA");
} else {
  fail(`INDUSTRY_PACK_MONTHLY expected 50000, got ${INDUSTRY_PACK_MONTHLY}`);
}

const exStart = exampleStart(7);
if (exStart.total === 59000) {
  ok(`exampleStart(7) returns total 59,000`);
} else {
  fail(`exampleStart(7) expected 59000, got ${exStart.total}`);
}

const expectedExtensions = {
  user1: 5000,
  users5: 20000,
  users10: 35000,
  legalEntity: 25000,
  industryPack: 50000,
};

for (const [key, expectedVal] of Object.entries(expectedExtensions)) {
  if (homePricing.extensions[key] === expectedVal) {
    ok(`Extension ${key} matches expected ${expectedVal}`);
  } else {
    fail(`Extension ${key}: expected ${expectedVal}, got ${homePricing.extensions[key]}`);
  }
}

// Check add-ons and connectors from 6.1
console.log("\n--- 2b. Add-ons & Connectors Rules ---");
const multiCompany = optionalCharges.addOns.find((a) => a.id === "multi-company");
if (multiCompany && multiCompany.rule.kind === "perEntity" && multiCompany.rule.amount === 25000) {
  ok("Add-on multi-company matches perEntity 25,000 FCFA");
} else {
  fail(`Add-on multi-company invalid: ${JSON.stringify(multiCompany)}`);
}

const neliasAi = optionalCharges.addOns.find((a) => a.id === "nelias-ai");
if (neliasAi && neliasAi.rule.kind === "fromPlusUsage" && neliasAi.rule.amount === 15000) {
  ok("Add-on nelias-ai matches fromPlusUsage 15,000 FCFA");
} else {
  fail(`Add-on nelias-ai invalid: ${JSON.stringify(neliasAi)}`);
}

// Check computed examples from the data
console.log("\n--- 2c. Computed Examples ---");
const tpeEx7 = composeMonthly("start", { modules: 7 });
if (tpeEx7 === 59000) {
  ok(`TPE with 7 modules = ${tpeEx7} (matches expected 59,000)`);
} else {
  fail(`TPE with 7 modules: expected 59000, got ${tpeEx7}`);
}

const bizEx9 = composeMonthly("business", { modules: 9 });
if (bizEx9 === 139000) {
  ok(`BUSINESS with 9 modules = ${bizEx9} (matches expected 139,000)`);
} else {
  fail(`BUSINESS with 9 modules: expected 139000, got ${bizEx9}`);
}

const soloEx = composeMonthly("solo");
if (soloEx === 20000) {
  ok(`SOLO example = ${soloEx} (matches expected 20,000)`);
} else {
  fail(`SOLO example: expected 20000, got ${soloEx}`);
}

const tpeEx = composeMonthly("start");
if (tpeEx === 49000) {
  ok(`TPE example = ${tpeEx} (matches expected 49,000)`);
} else {
  fail(`TPE example: expected 49000, got ${tpeEx}`);
}

const smeEx = composeMonthly("business", { packs5: 1 });
if (smeEx === 149000) {
  ok(`Distribution SME example = ${smeEx} (matches expected 149,000)`);
} else {
  fail(`Distribution SME example: expected 149000, got ${smeEx}`);
}

const pharmaEx = composeMonthly("business", { customerPortal: true });
if (pharmaEx === 144000) {
  ok(`Pharmacy example = ${pharmaEx} (matches expected 144,000)`);
} else {
  fail(`Pharmacy example: expected 144000, got ${pharmaEx}`);
}

const proEx = composeMonthly("professional");
const proExtra16 = extraModulesCost("professional", 16);
if (proEx === 249000 && proExtra16 === 0) {
  ok(`PROFESSIONAL example = ${proEx} (no extra module billable, got ${proExtra16})`);
} else {
  fail(`PROFESSIONAL example expected 249000 and 0 extra, got ${proEx} and ${proExtra16}`);
}

// 3. Scan src/sections/home/**/*.jsx, src/sections/pricing/**/*.jsx, src/pages/PricingPage.jsx,
// en/home.json, fr/home.json, en/faq.json, fr/faq.json, en/pricing.json, fr/pricing.json for NO amount literal (regex \d[\d.,\s\u00A0\u202F]*FCFA)
console.log("\n--- 3. FCFA Amount Literal Scan ---");
const amountRegex = /\d[\d.,\s\u00A0\u202F]*FCFA/g;

function collectFiles(dir, ext = ".jsx") {
  const results = [];
  try {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        results.push(...collectFiles(full, ext));
      } else if (extname(entry) === ext) {
        results.push(full);
      }
    }
  } catch {
    // Directory might not exist or be empty
  }
  return results;
}

const homeSectionsDir = join(projectRoot, "src", "sections", "home");
const faqSectionsDir = join(projectRoot, "src", "sections", "faq");
const pricingSectionsDir = join(projectRoot, "src", "sections", "pricing");
const featuresSectionsDir = join(projectRoot, "src", "sections", "features");
const homeJsxFiles = collectFiles(homeSectionsDir, ".jsx");
const faqJsxFiles = collectFiles(faqSectionsDir, ".jsx");
const pricingJsxFiles = collectFiles(pricingSectionsDir, ".jsx");
const featuresJsxFiles = collectFiles(featuresSectionsDir, ".jsx");
const filesToScan = [
  ...homeJsxFiles,
  ...faqJsxFiles,
  ...pricingJsxFiles,
  ...featuresJsxFiles,
  join(projectRoot, "src", "pages", "FaqPage.jsx"),
  join(projectRoot, "src", "pages", "PricingPage.jsx"),
  join(projectRoot, "src", "pages", "FeaturesPage.jsx"),
  join(projectRoot, "src", "i18n", "locales", "en", "home.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "home.json"),
  join(projectRoot, "src", "i18n", "locales", "en", "faq.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "faq.json"),
  join(projectRoot, "src", "i18n", "locales", "en", "pricing.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "pricing.json"),
  join(projectRoot, "src", "i18n", "locales", "en", "features.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "features.json"),
];

for (const file of filesToScan) {
  try {
    const content = readFileSync(file, "utf-8");
    const matches = content.match(amountRegex);
    const rel = file.replace(projectRoot, "").replace(/^[\\/]/, "");
    if (matches && matches.length > 0) {
      fail(`Found amount literal in ${rel}: ${matches.join(", ")}`);
    } else {
      ok(`No amount literals in ${rel}`);
    }
  } catch (err) {
    fail(`Could not read ${file}: ${err.message}`);
  }
}

// 4. Assert en/home.json and fr/home.json, en/faq.json and fr/faq.json, and en/pricing.json and fr/pricing.json have identical key structure
console.log("\n--- 4. i18n Key Structure Parity ---");
function checkKeyParity(enPath, frPath, label) {
  try {
    const enObj = JSON.parse(readFileSync(enPath, "utf-8"));
    const frObj = JSON.parse(readFileSync(frPath, "utf-8"));

    const enKeys = getKeyPaths(enObj);
    const frKeys = getKeyPaths(frObj);

    const missingInFr = enKeys.filter((k) => !frKeys.includes(k));
    const extraInFr = frKeys.filter((k) => !enKeys.includes(k));

    if (missingInFr.length === 0 && extraInFr.length === 0) {
      ok(`Key structure parity verified for ${label} (${enKeys.length} leaf keys)`);
    } else {
      if (missingInFr.length > 0) {
        fail(`Missing in fr/${label}: ${missingInFr.join(", ")}`);
      }
      if (extraInFr.length > 0) {
        fail(`Extra in fr/${label}: ${extraInFr.join(", ")}`);
      }
    }
  } catch (err) {
    fail(`Key parity check failed for ${label}: ${err.message}`);
  }
}

function getKeyPaths(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...getKeyPaths(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

checkKeyParity(
  join(projectRoot, "src", "i18n", "locales", "en", "home.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "home.json"),
  "home.json",
);

checkKeyParity(
  join(projectRoot, "src", "i18n", "locales", "en", "faq.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "faq.json"),
  "faq.json",
);

checkKeyParity(
  join(projectRoot, "src", "i18n", "locales", "en", "pricing.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "pricing.json"),
  "pricing.json",
);

checkKeyParity(
  join(projectRoot, "src", "i18n", "locales", "en", "features.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "features.json"),
  "features.json",
);

checkKeyParity(
  join(projectRoot, "src", "i18n", "locales", "en", "industries.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "industries.json"),
  "industries.json",
);

// 5. Deliberate absence of internal grid notes and legacy pricing wording
console.log("\n--- 5. Deliberate Absence of Internal Grid Information & Legacy Wording ---");
const forbiddenPhrases = [
  "Internal V2",
  "for developers",
  "Simulate my price",
  "Configure My NELIAS",
  "Hodi cost",
  "WHMCS",
  "Rahul",
  "\\bmargin\\b",
];

const pricingSourcesToScan = [
  join(projectRoot, "src", "pages", "PricingPage.jsx"),
  ...pricingJsxFiles,
  join(projectRoot, "src", "data", "pricing-catalog.js"),
  join(projectRoot, "src", "data", "home-pricing.js"),
  join(projectRoot, "src", "data", "plan-features.js"),
  join(projectRoot, "src", "i18n", "locales", "en", "pricing.json"),
  join(projectRoot, "src", "i18n", "locales", "fr", "pricing.json"),
];

for (const file of pricingSourcesToScan) {
  try {
    const content = readFileSync(file, "utf-8");
    const rel = file.replace(projectRoot, "").replace(/^[\\/]/, "");
    for (const phrase of forbiddenPhrases) {
      const regex = phrase.startsWith("\\b")
        ? new RegExp(phrase, "i")
        : new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      if (regex.test(content)) {
        fail(`Found forbidden phrase "${phrase}" in ${rel}`);
      }
    }
  } catch (err) {
    fail(`Could not scan ${file} for forbidden phrases: ${err.message}`);
  }
}
ok("All pricing sources are free of internal grid notes and legacy wording");

console.log("\n================================");
if (failures > 0) {
  console.error(`check:home FAILED with ${failures} error(s).`);
  process.exit(1);
} else {
  console.log("check:home OK");
  process.exit(0);
}
