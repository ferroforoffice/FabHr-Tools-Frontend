/** PF wage base used for employer & employee contributions. */
export type PfMode = 'STATUTORY_CEILING' | 'ACTUAL_BASIC' | 'CUSTOM' | 'NO_PF';

export type TaxRegime = 'NEW' | 'OLD';

/**
 * Tax year key, e.g. "2026-27".
 * For years >= 2026-27 the Income-tax Act, 2025 applies and the "Tax Year"
 * terminology replaces the older "Assessment Year" terminology. We keep
 * `FinancialYear` as the canonical type name for backwards compatibility and
 * expose `TaxYear` as an alias so new code can use the Act-2025 terminology.
 */
export type FinancialYear = '2025-26' | '2026-27' | '2027-28';
export type TaxYear = FinancialYear;

export interface SalaryCalculationInput {
  annualCtc: number;
  basicPercent: number;
  hraPercent: number;
  state: string;
  taxRegime: TaxRegime;
  financialYear?: FinancialYear;
  pfMode?: PfMode;
  /** Monthly PF wage when pfMode === 'CUSTOM'. */
  customMonthlyPfWage?: number;
  employerGratuity?: number;
  employerInsurance?: number;
  otherEmployerBenefits?: number;
  /** Old regime – annual rent paid for HRA exemption. */
  annualRentPaid?: number;
  isMetroCity?: boolean;
  deduction80C?: number;
  deduction80D?: number;
  deduction80CCD1B?: number;
  deduction80E?: number;
  deduction80G?: number;
  homeLoanInterest?: number;
  otherEligibleDeductions?: number;
}

export interface TaxSlab {
  /** Inclusive upper bound of the slab; null = no upper limit. */
  upTo: number | null;
  rate: number;
}

export interface SurchargeSlab {
  /** Total-income threshold above which this rate applies (exclusive of prior thresholds). */
  above: number;
  rate: number;
}

export interface RebateRule {
  /** Rebate applies only if total income (approx taxable) ≤ this amount. */
  maxIncome: number;
  /** Cap on rebate amount; null means full tax up to maxIncome. */
  maxRebate: number | null;
  /** When true, tax is limited so it does not exceed (income − maxIncome) in the margin. */
  marginalRelief: boolean;
}

/** Statutory HRA exemption percentages used by the 3-leg formula. */
export interface HraExemptionRates {
  /** Metro-city cap as a fraction of basic (e.g. 0.5). */
  metro: number;
  /** Non-metro cap as a fraction of basic (e.g. 0.4). */
  nonMetro: number;
  /** Rent-paid leg subtracts this fraction of basic (e.g. 0.1). */
  rentBasicFraction: number;
}

/** Versioned PF statutory configuration for a tax year. */
export interface PfRules {
  taxYear: TaxYear;
  /** Employee + employer PF contribution rate (e.g. 0.12). */
  rate: number;
  /** Statutory monthly PF wage ceiling for STATUTORY_CEILING mode. */
  statutoryMonthlyCeiling: number;
  /** PF modes supported for this tax year. */
  supportedModes: PfMode[];
  /** Optional rule version tag for auditability. */
  ruleVersion?: string;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface RegimeTaxRules {
  financialYear: FinancialYear;
  regime: TaxRegime;
  /** Legal framework that governs this tax year (e.g. "Income-tax Act, 1961" or "Income-tax Act, 2025"). */
  legalFramework: string;
  /** Rule version tag for auditability (e.g. "2026-27-v1"). */
  ruleVersion: string;
  /** ISO date the rule set is effective from (e.g. "2026-04-01"). */
  effectiveFrom?: string;
  /** ISO date the rule set is effective to (e.g. "2027-03-31"). */
  effectiveTo?: string;
  standardDeduction: number;
  slabs: TaxSlab[];
  rebate: RebateRule;
  surchargeSlabs: SurchargeSlab[];
  /** New regime often caps max surcharge (e.g. 25%). */
  maxSurchargeRate: number | null;
  cessRate: number;
  /** Old-regime HRA exemption percentages (ignored for NEW). */
  hraExemptionRates?: HraExemptionRates;
  /** Old-regime Chapter VI-A limits (ignored for NEW). */
  limits?: {
    section80C: number;
    section80DSelf: number;
    section80CCD1B: number;
    homeLoanInterest: number;
    otherEligible: number;
  };
}

export interface ProfessionalTaxResult {
  monthlyProfessionalTax: number;
  annualProfessionalTax: number;
}

export interface TaxBreakdown {
  /** Tax year that produced this breakdown. */
  taxYear: FinancialYear;
  /** Legal framework tag (e.g. "Income-tax Act, 2025"). */
  legalFramework: string;
  /** Rule version tag for auditability. */
  ruleVersion: string;
  standardDeduction: number;
  hraExemption: number;
  chapterViaDeductions: number;
  professionalTaxDeduction: number;
  taxableIncome: number;
  baseTax: number;
  rebate: number;
  surcharge: number;
  marginalRelief: number;
  cess: number;
  totalTax: number;
}

export interface SalaryCalculationResult {
  financialYear: FinancialYear;
  /** Legal framework that produced this result (e.g. "Income-tax Act, 2025"). */
  legalFramework: string;
  /** Rule version tag for auditability (e.g. "2026-27-v1"). */
  ruleVersion: string;
  annualCtc: number;
  annualBasic: number;
  annualHra: number;
  annualSpecialAllowance: number;

  employerPf: number;
  employerGratuity: number;
  employerInsurance: number;
  otherEmployerBenefits: number;

  grossSalary: number;

  employeePf: number;
  professionalTax: number;
  monthlyProfessionalTax: number;

  standardDeduction: number;
  hraExemption: number;
  otherTaxDeductions: number;

  taxableIncome: number;

  baseIncomeTax: number;
  rebate: number;
  surcharge: number;
  marginalRelief: number;
  cess: number;
  totalIncomeTax: number;

  totalEmployeeDeductions: number;

  annualTakeHome: number;
  monthlyTakeHome: number;

  tax: TaxBreakdown;
  pfMode: PfMode;
  taxRegime: TaxRegime;
}

export interface DeductionEligibility {
  entered: number;
  eligible: number;
  excess: number;
}

/**
 * Thrown when no statutory rule set is registered for the requested
 * (taxYear, regime) or (taxYear) PF combination. The engine refuses to
 * silently fall back to an old/different rule set.
 */
export class TaxRulesUnavailableError extends Error {
  constructor(
    message: string,
    readonly taxYear: string,
    readonly regime?: string
  ) {
    super(message);
    this.name = 'TaxRulesUnavailableError';
  }
}
