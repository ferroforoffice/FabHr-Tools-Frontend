import { Injectable } from '@angular/core';
import { FinancialYear, ProfessionalTaxResult } from './models';

interface PtSlab {
  upTo: number | null;
  monthly: number;
}

interface StatePtRule {
  /** Flat monthly when salary is in the highest bracket — optional override. */
  slabs: PtSlab[];
  /** States with no PT. */
  nil?: boolean;
}

/**
 * Versionable professional-tax tables keyed by FY.
 * Slabs are monthly PT based on monthly gross salary.
 */
const PT_RULES_2026_27: Record<string, StatePtRule> = {
  delhi: { nil: true, slabs: [] },
  haryana: { nil: true, slabs: [] },
  'uttar pradesh': { nil: true, slabs: [] },
  uttarakhand: { nil: true, slabs: [] },
  'himachal pradesh': { nil: true, slabs: [] },
  rajasthan: { nil: true, slabs: [] },
  punjab: { nil: true, slabs: [] },
  goa: { nil: true, slabs: [] },
  chandigarh: { nil: true, slabs: [] },
  'jammu and kashmir': { nil: true, slabs: [] },
  ladakh: { nil: true, slabs: [] },

  maharashtra: {
    slabs: [
      { upTo: 7500, monthly: 0 },
      { upTo: 10000, monthly: 175 },
      { upTo: null, monthly: 200 },
    ],
  },
  karnataka: {
    slabs: [
      { upTo: 15000, monthly: 0 },
      { upTo: 25000, monthly: 150 },
      { upTo: null, monthly: 200 },
    ],
  },
  'tamil nadu': {
    // Half-yearly TN slabs approximated as monthly
    slabs: [
      { upTo: 3500, monthly: 0 },
      { upTo: 5000, monthly: 30 },
      { upTo: 7500, monthly: 95 },
      { upTo: 10000, monthly: 143 },
      { upTo: 12500, monthly: 190 },
      { upTo: null, monthly: 208 },
    ],
  },
  'west bengal': {
    slabs: [
      { upTo: 10000, monthly: 0 },
      { upTo: 15000, monthly: 110 },
      { upTo: 25000, monthly: 130 },
      { upTo: 40000, monthly: 150 },
      { upTo: null, monthly: 200 },
    ],
  },
  gujarat: {
    slabs: [
      { upTo: 12000, monthly: 0 },
      { upTo: null, monthly: 200 },
    ],
  },
  telangana: {
    slabs: [
      { upTo: 15000, monthly: 0 },
      { upTo: 20000, monthly: 150 },
      { upTo: null, monthly: 200 },
    ],
  },
  'andhra pradesh': {
    slabs: [
      { upTo: 15000, monthly: 0 },
      { upTo: 20000, monthly: 150 },
      { upTo: null, monthly: 200 },
    ],
  },
  kerala: {
    slabs: [
      { upTo: 1999, monthly: 0 },
      { upTo: 2999, monthly: 20 },
      { upTo: 4999, monthly: 30 },
      { upTo: 7499, monthly: 50 },
      { upTo: 9999, monthly: 75 },
      { upTo: 12499, monthly: 100 },
      { upTo: 16666, monthly: 125 },
      { upTo: 20833, monthly: 166 },
      { upTo: null, monthly: 208 },
    ],
  },
  'madhya pradesh': {
    // MP: max ₹208 / month for higher salaries (₹2,496 annual)
    slabs: [
      { upTo: 18750, monthly: 0 },
      { upTo: 25000, monthly: 125 },
      { upTo: 33333, monthly: 167 },
      { upTo: null, monthly: 208 },
    ],
  },
  odisha: {
    slabs: [
      { upTo: 13304, monthly: 0 },
      { upTo: 25000, monthly: 125 },
      { upTo: null, monthly: 200 },
    ],
  },
  bihar: {
    slabs: [
      { upTo: 25000, monthly: 0 },
      { upTo: 41666, monthly: 83 },
      { upTo: 83333, monthly: 165 },
      { upTo: null, monthly: 208 },
    ],
  },
  assam: {
    slabs: [
      { upTo: 10000, monthly: 0 },
      { upTo: 15000, monthly: 150 },
      { upTo: 25000, monthly: 180 },
      { upTo: null, monthly: 208 },
    ],
  },
  jharkhand: {
    slabs: [
      { upTo: 25000, monthly: 0 },
      { upTo: 41667, monthly: 100 },
      { upTo: 66667, monthly: 150 },
      { upTo: null, monthly: 200 },
    ],
  },
  chhattisgarh: {
    slabs: [
      { upTo: 18750, monthly: 0 },
      { upTo: 25000, monthly: 150 },
      { upTo: null, monthly: 200 },
    ],
  },
};

const PT_BY_YEAR: Record<FinancialYear, Record<string, StatePtRule>> = {
  '2025-26': PT_RULES_2026_27,
  '2026-27': PT_RULES_2026_27,
  '2027-28': PT_RULES_2026_27,
};

const DEFAULT_STATE_RULE: StatePtRule = {
  slabs: [
    { upTo: 10000, monthly: 0 },
    { upTo: null, monthly: 200 },
  ],
};

@Injectable({ providedIn: 'root' })
export class ProfessionalTaxService {
  calculate(
    state: string,
    grossMonthlySalary: number,
    financialYear: FinancialYear = '2026-27'
  ): ProfessionalTaxResult {
    const salary = Math.max(0, this.safeNumber(grossMonthlySalary));
    const key = (state || '').trim().toLowerCase();
    const table = PT_BY_YEAR[financialYear] ?? PT_BY_YEAR['2026-27'];
    const rule = table[key] ?? DEFAULT_STATE_RULE;

    if (rule.nil) {
      return { monthlyProfessionalTax: 0, annualProfessionalTax: 0 };
    }

    let monthly = 0;
    for (const slab of rule.slabs) {
      if (slab.upTo === null || salary <= slab.upTo) {
        monthly = slab.monthly;
        break;
      }
    }

    monthly = Math.round(monthly);
    return {
      monthlyProfessionalTax: monthly,
      annualProfessionalTax: monthly * 12,
    };
  }

  private safeNumber(n: number): number {
    const v = Number(n);
    if (!Number.isFinite(v) || Number.isNaN(v)) return 0;
    return v;
  }
}
