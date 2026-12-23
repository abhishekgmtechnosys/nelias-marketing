import { plans, optionalCharges } from "./pricing-catalog.js";

// Figures of the pricing grid V3.1 of 27 November 2026.
export const MODULES_INCLUDED = { solo: 4, start: 6, business: 8, professional: 14 };
export const EXTRA_MODULE_MONTHLY = 10000;
export const INDUSTRY_PACK_MONTHLY = 50000; // use the catalog amount of industry-plus when it is numeric and equal
// TODO(Debass): the grid lists the 15-day free trial but also says its parameters are still to be validated; set show to false to hide it everywhere.
export const FREE_TRIAL = { show: true, days: 15 };

/**
 * Returns structured home pricing facts extracted from the catalog.
 *
 * @returns {{
 *   plans: {
 *     solo: { id: string, key: string, monthly: number, annual: number, users: number, legalEntities: number, storageGb: number },
 *     start: { id: string, key: string, monthly: number, annual: number, users: number, legalEntities: number, storageGb: number },
 *     business: { id: string, key: string, monthly: number, annual: number, users: number, legalEntities: number, storageGb: number },
 *     professional: { id: string, key: string, monthly: number, annual: number, users: number, legalEntities: number, storageGb: number },
 *     enterprise: { id: string, key: string, monthly: null, annual: null, users: null, legalEntities: null, storageGb: null }
 *   },
 *   extraModule: number,
 *   extensions: {
 *     user1: number,
 *     users5: number,
 *     users10: number,
 *     legalEntity: number,
 *     extraModule: number,
 *     industryPack: number
 *   }
 * }}
 */
export function getHomePricing() {
  const findPlan = (id) => {
    const p = plans.find((item) => item.id === id);
    if (!p) {
      throw new Error(`Plan ${id} not found in pricing-catalog.js`);
    }
    return {
      id: p.id,
      key: p.key,
      monthly: p.monthly,
      annual: p.annual,
      users: p.users,
      legalEntities: p.legalEntities,
      storageGb: p.storageGb,
    };
  };

  const findCapacity = (id) => {
    const item = optionalCharges.capacity?.find((c) => c.id === id);
    return item?.rule?.amount ?? 0;
  };

  const findIndustryPack = () => {
    // Check if optionalCharges holds a numeric industry-plus amount
    for (const group of Object.values(optionalCharges)) {
      if (Array.isArray(group)) {
        const item = group.find((c) => c.id === "industry-plus");
        if (typeof item?.rule?.amount === "number") {
          return item.rule.amount;
        }
      }
    }
    return INDUSTRY_PACK_MONTHLY;
  };

  const extensions = {
    user1: findCapacity("user-1"),
    users5: findCapacity("users-5"),
    users10: findCapacity("users-10"),
    legalEntity: findCapacity("legal-entity"),
    extraModule: EXTRA_MODULE_MONTHLY,
    industryPack: findIndustryPack(),
  };

  return {
    plans: {
      solo: findPlan("solo"),
      start: findPlan("start"),
      business: findPlan("business"),
      professional: findPlan("professional"),
      enterprise: findPlan("enterprise"),
    },
    extraModule: EXTRA_MODULE_MONTHLY,
    extensions,
  };
}

/**
 * Calculates extra modules cost for a plan.
 * Professional includes all 14 modules, so extra modules cost is always 0.
 *
 * @param {string} planId
 * @param {number} modules
 * @returns {number}
 */
export function extraModulesCost(planId, modules) {
  if (planId === "professional" || planId === "enterprise") {
    return 0;
  }
  const included = MODULES_INCLUDED[planId] ?? 0;
  return EXTRA_MODULE_MONTHLY * Math.max(0, modules - included);
}

/**
 * Composes monthly subscription price based on plan and selected options.
 *
 * @param {string} planId
 * @param {Object} [options]
 * @param {number} [options.modules]
 * @param {number} [options.packs5]
 * @param {boolean} [options.customerPortal]
 * @returns {number}
 */
export function composeMonthly(planId, { modules, packs5 = 0, customerPortal = false } = {}) {
  const plan = plans.find((p) => p.id === planId);
  const base = plan?.monthly ?? 0;
  const extraMod = modules !== undefined ? extraModulesCost(planId, modules) : 0;
  const pack5Price = optionalCharges.capacity?.find((c) => c.id === "users-5")?.rule?.amount ?? 20000;
  const portalPrice = optionalCharges.addOns?.find((a) => a.id === "customer-portal-plus")?.rule?.amount ?? 15000;
  return base + extraMod + (packs5 * pack5Price) + (customerPortal ? portalPrice : 0);
}

/**
 * Legacy helper for TPE (START) example calculation.
 *
 * @param {number} [modules=7]
 * @returns {{ base: number, extra: number, total: number }}
 */
export function exampleStart(modules = 7) {
  const startPlan = plans.find((p) => p.id === "start");
  const base = startPlan?.monthly ?? 49000;
  const extra = extraModulesCost("start", modules);
  return {
    base,
    extra,
    total: base + extra,
  };
}
