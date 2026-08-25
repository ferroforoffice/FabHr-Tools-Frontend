import {
  FinancialYear,
  HraExemptionRates,
  PfMode,
  PfRules,
  RegimeTaxRules,
  TaxRegime,
  TaxRulesUnavailableError,
} from './models';

/**
 * Versioned income-tax rules by financial year + regime.
 * Update / add years here when government slabs change — UI stays untouched.
 *
 * For tax years >= 2026-27 the Income-tax Act, 2025 applies and the "Tax Year"
 * terminology replaces the older "Assessment Year" terminology.
 */

const ACT_1961 = 'Income-tax Act, 1961';
const ACT_2025 = 'Income-tax Act, 2025';

const HRA_RATES: HraExemptionRates = {
  metro: 0.5,
  nonMetro: 0.4,
  rentBasicFraction: 0.1,
};

const RULES_2025_26_NEW: RegimeTaxRules = {
  financialYear: '2025-26',
  regime: 'NEW',
  legalFramework: ACT_1961,
  ruleVersion: '2025-26-v1',
  effectiveFrom: '2025-04-01',
  effectiveTo: '2026-03-31',
  standardDeduction: 75000,
  slabs: [
    { upTo: 300000, rate: 0 },
    { upTo: 700000, rate: 0.05 },
    { upTo: 1000000, rate: 0.1 },
    { upTo: 1200000, rate: 0.15 },
    { upTo: 1500000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
  // Budget 2024-style: full rebate up to ₹7L taxable
  rebate: { maxIncome: 700000, maxRebate: 25000, marginalRelief: true },
  surchargeSlabs: [
    { above: 5000000, rate: 0.1 },
    { above: 10000000, rate: 0.15 },
    { above: 20000000, rate: 0.25 },
  ],
  maxSurchargeRate: 0.25,
  cessRate: 0.04,
};

const RULES_2025_26_OLD: RegimeTaxRules = {
  financialYear: '2025-26',
  regime: 'OLD',
  legalFramework: ACT_1961,
  ruleVersion: '2025-26-v1',
  effectiveFrom: '2025-04-01',
  effectiveTo: '2026-03-31',
  standardDeduction: 50000,
  slabs: [
    { upTo: 250000, rate: 0 },
    { upTo: 500000, rate: 0.05 },
    { upTo: 1000000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
  rebate: { maxIncome: 500000, maxRebate: 12500, marginalRelief: false },
  surchargeSlabs: [
    { above: 5000000, rate: 0.1 },
    { above: 10000000, rate: 0.15 },
    { above: 20000000, rate: 0.25 },
    { above: 50000000, rate: 0.37 },
  ],
  maxSurchargeRate: 0.37,
  cessRate: 0.04,
  hraExemptionRates: HRA_RATES,
  limits: {
    section80C: 150000,
    section80DSelf: 25000,
    section80CCD1B: 50000,
    homeLoanInterest: 200000,
    otherEligible: 500000,
  },
};

/** AY 2026-27 / FY 2025-26 Budget 2025 revised new-regime slabs. */
const RULES_2026_27_NEW: RegimeTaxRules = {
  financialYear: '2026-27',
  regime: 'NEW',
  legalFramework: ACT_2025,
  ruleVersion: '2026-27-v1',
  effectiveFrom: '2026-04-01',
  effectiveTo: '2027-03-31',
  standardDeduction: 75000,
  slabs: [
    { upTo: 400000, rate: 0 },
    { upTo: 800000, rate: 0.05 },
    { upTo: 1200000, rate: 0.1 },
    { upTo: 1600000, rate: 0.15 },
    { upTo: 2000000, rate: 0.2 },
    { upTo: 2400000, rate: 0.25 },
    { upTo: null, rate: 0.3 },
  ],
  // Full rebate when total income ≤ ₹12L under new regime
  rebate: { maxIncome: 1200000, maxRebate: null, marginalRelief: true },
  surchargeSlabs: [
    { above: 5000000, rate: 0.1 },
    { above: 10000000, rate: 0.15 },
    { above: 20000000, rate: 0.25 },
  ],
  maxSurchargeRate: 0.25,
  cessRate: 0.04,
};

const RULES_2026_27_OLD: RegimeTaxRules = {
  financialYear: '2026-27',
  regime: 'OLD',
  legalFramework: ACT_2025,
  ruleVersion: '2026-27-v1',
  effectiveFrom: '2026-04-01',
  effectiveTo: '2027-03-31',
  standardDeduction: 50000,
  slabs: [
    { upTo: 250000, rate: 0 },
    { upTo: 500000, rate: 0.05 },
    { upTo: 1000000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
  rebate: { maxIncome: 500000, maxRebate: 12500, marginalRelief: false },
  surchargeSlabs: [
    { above: 5000000, rate: 0.1 },
    { above: 10000000, rate: 0.15 },
    { above: 20000000, rate: 0.25 },
    { above: 50000000, rate: 0.37 },
  ],
  maxSurchargeRate: 0.37,
  cessRate: 0.04,
  hraExemptionRates: HRA_RATES,
  limits: {
    section80C: 150000,
    section80DSelf: 25000,
    section80CCD1B: 50000,
    homeLoanInterest: 200000,
    otherEligible: 500000,
  },
};

/**
 * Stub for Tax Year 2027-28 (Income-tax Act, 2025).
 * Demonstrates that a new tax year can be added by registering rule sets
 * WITHOUT touching the calculation engine. Replace these placeholders with
 * the official slabs once the government notifies them.
 */
const RULES_2027_28_NEW: RegimeTaxRules = {
  financialYear: '2027-28',
  regime: 'NEW',
  legalFramework: ACT_2025,
  ruleVersion: '2027-28-v1-draft',
  effectiveFrom: '2027-04-01',
  effectiveTo: '2028-03-31',
  standardDeduction: 75000,
  slabs: [
    { upTo: 400000, rate: 0 },
    { upTo: 800000, rate: 0.05 },
    { upTo: 1200000, rate: 0.1 },
    { upTo: 1600000, rate: 0.15 },
    { upTo: 2000000, rate: 0.2 },
    { upTo: 2400000, rate: 0.25 },
    { upTo: null, rate: 0.3 },
  ],
  rebate: { maxIncome: 1200000, maxRebate: null, marginalRelief: true },
  surchargeSlabs: [
    { above: 5000000, rate: 0.1 },
    { above: 10000000, rate: 0.15 },
    { above: 20000000, rate: 0.25 },
  ],
  maxSurchargeRate: 0.25,
  cessRate: 0.04,
};

const RULES_2027_28_OLD: RegimeTaxRules = {
  financialYear: '2027-28',
  regime: 'OLD',
  legalFramework: ACT_2025,
  ruleVersion: '2027-28-v1-draft',
  effectiveFrom: '2027-04-01',
  effectiveTo: '2028-03-31',
  standardDeduction: 50000,
  slabs: [
    { upTo: 250000, rate: 0 },
    { upTo: 500000, rate: 0.05 },
    { upTo: 1000000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
  rebate: { maxIncome: 500000, maxRebate: 12500, marginalRelief: false },
  surchargeSlabs: [
    { above: 5000000, rate: 0.1 },
    { above: 10000000, rate: 0.15 },
    { above: 20000000, rate: 0.25 },
    { above: 50000000, rate: 0.37 },
  ],
  maxSurchargeRate: 0.37,
  cessRate: 0.04,
  hraExemptionRates: HRA_RATES,
  limits: {
    section80C: 150000,
    section80DSelf: 25000,
    section80CCD1B: 50000,
    homeLoanInterest: 200000,
    otherEligible: 500000,
  },
};

const REGISTRY: Record<FinancialYear, Record<TaxRegime, RegimeTaxRules>> = {
  '2025-26': { NEW: RULES_2025_26_NEW, OLD: RULES_2025_26_OLD },
  '2026-27': { NEW: RULES_2026_27_NEW, OLD: RULES_2026_27_OLD },
  '2027-28': { NEW: RULES_2027_28_NEW, OLD: RULES_2027_28_OLD },
};

export const DEFAULT_FINANCIAL_YEAR: FinancialYear = '2026-27';

// ── Versioned PF statutory configuration ────────────────────────────────────
const PF_RULES_2025_26: PfRules = {
  taxYear: '2025-26',
  rate: 0.12,
  statutoryMonthlyCeiling: 15000,
  supportedModes: ['STATUTORY_CEILING', 'ACTUAL_BASIC', 'CUSTOM', 'NO_PF'],
  ruleVersion: 'pf-2025-26-v1',
  effectiveFrom: '2025-04-01',
  effectiveTo: '2026-03-31',
};

const PF_RULES_2026_27: PfRules = {
  taxYear: '2026-27',
  rate: 0.12,
  statutoryMonthlyCeiling: 15000,
  supportedModes: ['STATUTORY_CEILING', 'ACTUAL_BASIC', 'CUSTOM', 'NO_PF'],
  ruleVersion: 'pf-2026-27-v1',
  effectiveFrom: '2026-04-01',
  effectiveTo: '2027-03-31',
};

const PF_RULES_2027_28: PfRules = {
  taxYear: '2027-28',
  rate: 0.12,
  statutoryMonthlyCeiling: 15000,
  supportedModes: ['STATUTORY_CEILING', 'ACTUAL_BASIC', 'CUSTOM', 'NO_PF'],
  ruleVersion: 'pf-2027-28-v1-draft',
  effectiveFrom: '2027-04-01',
  effectiveTo: '2028-03-31',
};

const PF_REGISTRY: Record<FinancialYear, PfRules> = {
  '2025-26': PF_RULES_2025_26,
  '2026-27': PF_RULES_2026_27,
  '2027-28': PF_RULES_2027_28,
};

export class TaxRuleProvider {
  /**
   * Returns the rule set for the given (taxYear, regime).
   * Throws `TaxRulesUnavailableError` if no rule set is registered — the
   * engine never silently falls back to a different year/regime.
   */
  static getRules(financialYear: FinancialYear, regime: TaxRegime): RegimeTaxRules {
    const yearRules = REGISTRY[financialYear];
    if (!yearRules) {
      throw new TaxRulesUnavailableError(
        `Applicable tax rules are unavailable for Tax Year ${financialYear}. Please select a supported Tax Year.`,
        financialYear,
        regime
      );
    }
    const rules = yearRules[regime];
    if (!rules) {
      throw new TaxRulesUnavailableError(
        `Applicable tax rules are unavailable for Tax Year ${financialYear} (${regime} regime). Please select a supported Tax Year.`,
        financialYear,
        regime
      );
    }
    return rules;
  }

  static getPfRules(financialYear: FinancialYear): PfRules {
    const rules = PF_REGISTRY[financialYear];
    if (!rules) {
      throw new TaxRulesUnavailableError(
        `Applicable PF rules are unavailable for Tax Year ${financialYear}. Please select a supported Tax Year.`,
        financialYear
      );
    }
    return rules;
  }

  static supportedYears(): FinancialYear[] {
    return Object.keys(REGISTRY) as FinancialYear[];
  }

  static supportsYear(financialYear: string): boolean {
    return Object.prototype.hasOwnProperty.call(REGISTRY, financialYear);
  }
}
