import { Injectable } from '@angular/core';
import {
  DeductionEligibility,
  FinancialYear,
  RegimeTaxRules,
  SalaryCalculationInput,
  TaxBreakdown,
  TaxSlab,
} from './models';
import { DEFAULT_FINANCIAL_YEAR, TaxRuleProvider } from './tax-rules';

export interface TaxEngineInput {
  grossSalary: number;
  annualBasic: number;
  annualHra: number;
  annualProfessionalTax: number;
  regime: 'NEW' | 'OLD';
  financialYear?: FinancialYear;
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

@Injectable({ providedIn: 'root' })
export class TaxCalculationService {
  calculate(input: TaxEngineInput): TaxBreakdown {
    if (input.regime === 'NEW') {
      return this.calculateNewRegimeTax(input);
    }
    return this.calculateOldRegimeTax(input);
  }

  calculateNewRegimeTax(input: TaxEngineInput): TaxBreakdown {
    const year = input.financialYear ?? DEFAULT_FINANCIAL_YEAR;
    const rules = TaxRuleProvider.getRules(year, 'NEW');
    const gross = this.safe(input.grossSalary);
    const standardDeduction = Math.min(rules.standardDeduction, gross);

    // New regime: only standard deduction reduces gross to taxable income.
    // PT and employee PF are NOT deducted from taxable income under new regime rules.
    const taxableIncome = Math.max(0, gross - standardDeduction);

    return this.computeTaxLiability({
      standardDeduction,
      hraExemption: 0,
      chapterViaDeductions: 0,
      professionalTaxDeduction: 0,
      taxableIncome,
      // Surcharge threshold is evaluated on taxable income (gross − std deduction)
      // i.e. the same income base on which progressive slab tax is computed.
      totalIncome: taxableIncome,
      rules,
    });
  }

  calculateOldRegimeTax(input: TaxEngineInput): TaxBreakdown {
    const year = input.financialYear ?? DEFAULT_FINANCIAL_YEAR;
    const rules = TaxRuleProvider.getRules(year, 'OLD');
    const limits = rules.limits!;
    const gross = this.safe(input.grossSalary);
    const standardDeduction = Math.min(rules.standardDeduction, gross);

    const hraExemption = this.calculateHraExemption({
      annualHra: this.safe(input.annualHra),
      annualBasic: this.safe(input.annualBasic),
      annualRentPaid: this.safe(input.annualRentPaid),
      isMetroCity: !!input.isMetroCity,
      rates: rules.hraExemptionRates,
    });

    const d80C = this.cap(this.safe(input.deduction80C), limits.section80C);
    const d80D = this.cap(this.safe(input.deduction80D), limits.section80DSelf);
    const d80Ccd = this.cap(this.safe(input.deduction80CCD1B), limits.section80CCD1B);
    const d80E = Math.max(0, this.safe(input.deduction80E));
    const d80G = Math.max(0, this.safe(input.deduction80G));
    const homeLoan = this.cap(this.safe(input.homeLoanInterest), limits.homeLoanInterest);
    const other = this.cap(this.safe(input.otherEligibleDeductions), limits.otherEligible);

    const chapterVia =
      d80C.eligible +
      d80D.eligible +
      d80Ccd.eligible +
      d80E +
      d80G +
      homeLoan.eligible +
      other.eligible;

    const ptDeduction = Math.max(0, this.safe(input.annualProfessionalTax));

    // Income under head salary after exemptions, used for surcharge threshold approximation
    const incomeAfterExemptions = Math.max(
      0,
      gross - standardDeduction - hraExemption
    );

    const taxableIncome = Math.max(0, incomeAfterExemptions - chapterVia - ptDeduction);

    return this.computeTaxLiability({
      standardDeduction,
      hraExemption,
      chapterViaDeductions: chapterVia,
      professionalTaxDeduction: ptDeduction,
      taxableIncome,
      totalIncome: taxableIncome + chapterVia + ptDeduction, // ≈ total income post exemptions pre-rebate basis
      rules,
    });
  }

  /**
   * HRA exemption = min of:
   * 1) Actual HRA received
   * 2) Rent paid − rentBasicFraction × salary (basic)
   * 3) metro (50%) or nonMetro (40%) of basic
   * The statutory percentages come from the selected tax year's rules.
   */
  calculateHraExemption(opts: {
    annualHra: number;
    annualBasic: number;
    annualRentPaid: number;
    isMetroCity: boolean;
    rates?: { metro: number; nonMetro: number; rentBasicFraction: number };
  }): number {
    const hra = Math.max(0, this.safe(opts.annualHra));
    const basic = Math.max(0, this.safe(opts.annualBasic));
    const rent = Math.max(0, this.safe(opts.annualRentPaid));
    const rates = opts.rates ?? { metro: 0.5, nonMetro: 0.4, rentBasicFraction: 0.1 };

    if (rent <= 0 || hra <= 0 || basic <= 0) {
      return 0;
    }

    const rentMinus10 = Math.max(0, rent - basic * rates.rentBasicFraction);
    const cityPercent = opts.isMetroCity ? rates.metro : rates.nonMetro;
    const cityCap = basic * cityPercent;

    return Math.floor(Math.min(hra, rentMinus10, cityCap));
  }

  getDeductionEligibility(entered: number, limit: number): DeductionEligibility {
    const e = Math.max(0, this.safe(entered));
    const eligible = Math.min(e, limit);
    return { entered: e, eligible, excess: Math.max(0, e - eligible) };
  }

  /** Progressive slab tax — rate applies only to income falling in each band. */
  applySlabs(taxableIncome: number, slabs: TaxSlab[]): number {
    const income = Math.max(0, this.safe(taxableIncome));
    let tax = 0;
    let lower = 0;

    for (const slab of slabs) {
      const upper = slab.upTo ?? Number.POSITIVE_INFINITY;
      if (income <= lower) {
        break;
      }
      const band = Math.min(income, upper) - lower;
      if (band > 0) {
        tax += band * slab.rate;
      }
      lower = upper;
      if (income <= upper) {
        break;
      }
    }
    return tax;
  }

  private computeTaxLiability(args: {
    standardDeduction: number;
    hraExemption: number;
    chapterViaDeductions: number;
    professionalTaxDeduction: number;
    taxableIncome: number;
    totalIncome: number;
    rules: RegimeTaxRules;
  }): TaxBreakdown {
    const { rules, taxableIncome, totalIncome } = args;

    const progressiveTax = this.applySlabs(taxableIncome, rules.slabs);

    // Section 87A
    let rebate = 0;
    if (taxableIncome <= rules.rebate.maxIncome) {
      rebate =
        rules.rebate.maxRebate === null
          ? progressiveTax
          : Math.min(progressiveTax, rules.rebate.maxRebate);
    }

    let taxAfterRebate = Math.max(0, progressiveTax - rebate);
    let rebateMarginalRelief = 0;

    // Marginal relief when income is just above the 87A threshold
    if (
      rules.rebate.marginalRelief &&
      taxableIncome > rules.rebate.maxIncome &&
      rebate === 0
    ) {
      const excessIncome = taxableIncome - rules.rebate.maxIncome;
      if (progressiveTax > excessIncome) {
        rebateMarginalRelief = progressiveTax - excessIncome;
        taxAfterRebate = excessIncome;
        rebate += rebateMarginalRelief;
      }
    }

    const { surchargeBeforeRelief, marginalRelief: surchargeRelief } =
      this.calculateSurcharge(taxAfterRebate, totalIncome, rules);

    const surcharge = Math.max(0, surchargeBeforeRelief - surchargeRelief);
    const taxPlusSurcharge = taxAfterRebate + surcharge;
    const cess = taxPlusSurcharge * rules.cessRate;
    const totalTax = this.roundTax(taxPlusSurcharge + cess);

    return {
      taxYear: rules.financialYear,
      legalFramework: rules.legalFramework,
      ruleVersion: rules.ruleVersion,
      standardDeduction: Math.round(args.standardDeduction),
      hraExemption: Math.round(args.hraExemption),
      chapterViaDeductions: Math.round(args.chapterViaDeductions),
      professionalTaxDeduction: Math.round(args.professionalTaxDeduction),
      taxableIncome: Math.round(taxableIncome),
      baseTax: this.roundTax(progressiveTax),
      rebate: this.roundTax(rebate),
      surcharge: this.roundTax(surcharge),
      marginalRelief: this.roundTax(surchargeRelief + rebateMarginalRelief),
      cess: this.roundTax(cess),
      totalTax,
    };
  }

  private calculateSurcharge(
    taxAfterRebate: number,
    totalIncome: number,
    rules: RegimeTaxRules
  ): { surchargeBeforeRelief: number; marginalRelief: number } {
    if (taxAfterRebate <= 0 || totalIncome <= 0) {
      return { surchargeBeforeRelief: 0, marginalRelief: 0 };
    }

    const sorted = [...rules.surchargeSlabs].sort((a, b) => a.above - b.above);
    let rate = 0;
    let threshold = 0;
    for (const s of sorted) {
      if (totalIncome > s.above) {
        rate = s.rate;
        threshold = s.above;
      }
    }
    if (rules.maxSurchargeRate != null) {
      rate = Math.min(rate, rules.maxSurchargeRate);
    }
    if (rate <= 0) {
      return { surchargeBeforeRelief: 0, marginalRelief: 0 };
    }

    const surchargeBeforeRelief = taxAfterRebate * rate;

    // Marginal relief at surcharge thresholds
    let marginalRelief = 0;
    if (threshold > 0 && totalIncome > threshold) {
      const taxAtThreshold = this.taxAfterRebateAt(threshold, rules);
      const taxPlusSurcharge = taxAfterRebate + surchargeBeforeRelief;
      const maxAllowed = taxAtThreshold + (totalIncome - threshold);
      if (taxPlusSurcharge > maxAllowed) {
        marginalRelief = Math.min(surchargeBeforeRelief, taxPlusSurcharge - maxAllowed);
      }
    }

    return { surchargeBeforeRelief, marginalRelief };
  }

  private taxAfterRebateAt(income: number, rules: RegimeTaxRules): number {
    const progressive = this.applySlabs(income, rules.slabs);
    if (income <= rules.rebate.maxIncome) {
      const rebate =
        rules.rebate.maxRebate === null
          ? progressive
          : Math.min(progressive, rules.rebate.maxRebate);
      return Math.max(0, progressive - rebate);
    }
    return progressive;
  }

  private cap(value: number, limit: number): DeductionEligibility {
    return this.getDeductionEligibility(value, limit);
  }

  private roundTax(n: number): number {
    return Math.round(this.safe(n));
  }

  private safe(n: number | undefined | null): number {
    const v = Number(n);
    if (!Number.isFinite(v) || Number.isNaN(v)) return 0;
    return v;
  }

  fromSalaryInput(
    input: SalaryCalculationInput,
    structure: {
      grossSalary: number;
      annualBasic: number;
      annualHra: number;
      annualProfessionalTax: number;
    }
  ): TaxBreakdown {
    return this.calculate({
      grossSalary: structure.grossSalary,
      annualBasic: structure.annualBasic,
      annualHra: structure.annualHra,
      annualProfessionalTax: structure.annualProfessionalTax,
      regime: input.taxRegime,
      financialYear: input.financialYear,
      annualRentPaid: input.annualRentPaid,
      isMetroCity: input.isMetroCity,
      deduction80C: input.deduction80C,
      deduction80D: input.deduction80D,
      deduction80CCD1B: input.deduction80CCD1B,
      deduction80E: input.deduction80E,
      deduction80G: input.deduction80G,
      homeLoanInterest: input.homeLoanInterest,
      otherEligibleDeductions: input.otherEligibleDeductions,
    });
  }
}
