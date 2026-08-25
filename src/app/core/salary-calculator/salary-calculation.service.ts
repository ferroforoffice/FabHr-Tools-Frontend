import { Injectable, inject } from '@angular/core';
import {
  FinancialYear,
  PfMode,
  SalaryCalculationInput,
  SalaryCalculationResult,
} from './models';
import { ProfessionalTaxService } from './professional-tax.service';
import { TaxCalculationService } from './tax-calculation.service';
import { DEFAULT_FINANCIAL_YEAR, TaxRuleProvider } from './tax-rules';

/**
 * Statutory EPF wage ceiling kept as a defensive fallback only — the live
 * values come from the versioned `PfRules` registry in tax-rules.ts.
 */
@Injectable({ providedIn: 'root' })
export class SalaryCalculationService {
  private readonly ptService = inject(ProfessionalTaxService);
  private readonly taxService = inject(TaxCalculationService);

  calculate(raw: SalaryCalculationInput): SalaryCalculationResult {
    const input = this.sanitize(raw);
    const fy: FinancialYear = input.financialYear ?? DEFAULT_FINANCIAL_YEAR;
    const pfMode: PfMode = input.pfMode ?? 'STATUTORY_CEILING';
    const pfRules = TaxRuleProvider.getPfRules(fy);

    const annualCtc = input.annualCtc;
    const annualBasic = this.roundRupee((annualCtc * input.basicPercent) / 100);
    const annualHra = this.roundRupee((annualBasic * input.hraPercent) / 100);

    const monthlyBasic = annualBasic / 12;
    const annualEmployerPf = this.roundRupee(
      this.computeAnnualPf(monthlyBasic, pfMode, input.customMonthlyPfWage, pfRules)
    );
    // Employee PF: conceptually separate from Employer PF.
    // Employer PF is a CTC component (deducted from CTC to arrive at Gross).
    // Employee PF is a salary deduction (deducted from Gross to arrive at Take-Home).
    // Both use the same PF mode & rate (12%), so they are numerically equal, but
    // they must never be confused — do NOT use one value for both purposes.
    const annualEmployeePf = this.roundRupee(
      this.computeAnnualPf(monthlyBasic, pfMode, input.customMonthlyPfWage, pfRules)
    );

    const employerGratuity = this.roundRupee(input.employerGratuity ?? 0);
    const employerInsurance = this.roundRupee(input.employerInsurance ?? 0);
    const otherEmployerBenefits = this.roundRupee(input.otherEmployerBenefits ?? 0);

    // Gross = CTC − employer-side CTC components (not employee deductions)
    const grossSalary = Math.max(
      0,
      this.roundRupee(
        annualCtc -
          annualEmployerPf -
          employerGratuity -
          employerInsurance -
          otherEmployerBenefits
      )
    );

    const annualSpecialAllowance = Math.max(
      0,
      this.roundRupee(grossSalary - annualBasic - annualHra)
    );

    const monthlyGross = grossSalary / 12;
    const pt = this.ptService.calculate(input.state, monthlyGross, fy);

    const tax = this.taxService.fromSalaryInput(input, {
      grossSalary,
      annualBasic,
      annualHra,
      annualProfessionalTax: pt.annualProfessionalTax,
    });

    const totalEmployeeDeductions = this.roundRupee(
      annualEmployeePf + pt.annualProfessionalTax + tax.totalTax
    );

    const annualTakeHome = Math.max(0, this.roundRupee(grossSalary - totalEmployeeDeductions));
    // Source of truth is annual; monthly is always annual / 12
    const monthlyTakeHome = this.roundRupee(annualTakeHome / 12);

    return {
      financialYear: fy,
      legalFramework: tax.legalFramework,
      ruleVersion: tax.ruleVersion,
      annualCtc,
      annualBasic,
      annualHra,
      annualSpecialAllowance,
      employerPf: annualEmployerPf,
      employerGratuity,
      employerInsurance,
      otherEmployerBenefits,
      grossSalary,
      employeePf: annualEmployeePf,
      professionalTax: pt.annualProfessionalTax,
      monthlyProfessionalTax: pt.monthlyProfessionalTax,
      standardDeduction: tax.standardDeduction,
      hraExemption: tax.hraExemption,
      otherTaxDeductions: tax.chapterViaDeductions,
      taxableIncome: tax.taxableIncome,
      baseIncomeTax: tax.baseTax,
      rebate: tax.rebate,
      surcharge: tax.surcharge,
      marginalRelief: tax.marginalRelief,
      cess: tax.cess,
      totalIncomeTax: tax.totalTax,
      totalEmployeeDeductions,
      annualTakeHome,
      monthlyTakeHome,
      tax,
      pfMode,
      taxRegime: input.taxRegime,
    };
  }

  /**
   * Annual PF for one party (employer or employee) under the selected mode.
   * Statutory rate and ceiling come from the versioned `PfRules` registry.
   */
  computeAnnualPf(
    monthlyBasic: number,
    mode: PfMode,
    customMonthlyPfWage = 0,
    pfRules?: { rate: number; statutoryMonthlyCeiling: number }
  ): number {
    const basic = Math.max(0, this.safe(monthlyBasic));
    const rate = pfRules?.rate ?? 0.12;
    const ceiling = pfRules?.statutoryMonthlyCeiling ?? 15000;

    if (mode === 'NO_PF') {
      return 0;
    }

    let monthlyPfWage: number;
    switch (mode) {
      case 'ACTUAL_BASIC':
        monthlyPfWage = basic;
        break;
      case 'CUSTOM':
        monthlyPfWage = Math.max(0, this.safe(customMonthlyPfWage));
        break;
      case 'STATUTORY_CEILING':
      default:
        monthlyPfWage = Math.min(basic, ceiling);
        break;
    }

    return monthlyPfWage * rate * 12;
  }

  private sanitize(raw: SalaryCalculationInput): SalaryCalculationInput {
    return {
      ...raw,
      annualCtc: this.positive(raw.annualCtc),
      basicPercent: this.clamp(this.safe(raw.basicPercent), 0, 100),
      hraPercent: this.clamp(this.safe(raw.hraPercent), 0, 100),
      state: (raw.state || '').trim() || 'Maharashtra',
      taxRegime: raw.taxRegime === 'OLD' ? 'OLD' : 'NEW',
      financialYear: raw.financialYear ?? DEFAULT_FINANCIAL_YEAR,
      pfMode: raw.pfMode ?? 'STATUTORY_CEILING',
      customMonthlyPfWage: this.positive(raw.customMonthlyPfWage ?? 0),
      employerGratuity: this.positive(raw.employerGratuity ?? 0),
      employerInsurance: this.positive(raw.employerInsurance ?? 0),
      otherEmployerBenefits: this.positive(raw.otherEmployerBenefits ?? 0),
      annualRentPaid: this.positive(raw.annualRentPaid ?? 0),
      isMetroCity: !!raw.isMetroCity,
      deduction80C: this.positive(raw.deduction80C ?? 0),
      deduction80D: this.positive(raw.deduction80D ?? 0),
      deduction80CCD1B: this.positive(raw.deduction80CCD1B ?? 0),
      deduction80E: this.positive(raw.deduction80E ?? 0),
      deduction80G: this.positive(raw.deduction80G ?? 0),
      homeLoanInterest: this.positive(raw.homeLoanInterest ?? 0),
      otherEligibleDeductions: this.positive(raw.otherEligibleDeductions ?? 0),
    };
  }

  private roundRupee(n: number): number {
    return Math.round(this.safe(n));
  }

  private safe(n: number): number {
    const v = Number(n);
    if (!Number.isFinite(v) || Number.isNaN(v)) return 0;
    return v;
  }

  private positive(n: number): number {
    return Math.max(0, this.safe(n));
  }

  private clamp(n: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, n));
  }
}
