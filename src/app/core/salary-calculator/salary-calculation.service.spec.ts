import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { SalaryCalculationService } from './salary-calculation.service';
import { TaxCalculationService } from './tax-calculation.service';
import { ProfessionalTaxService } from './professional-tax.service';
import { TaxRuleProvider } from './tax-rules';
import { SalaryCalculationInput } from './models';

describe('SalaryCalculationService', () => {
  let service: SalaryCalculationService;
  let taxService: TaxCalculationService;
  let ptService: ProfessionalTaxService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SalaryCalculationService, TaxCalculationService, ProfessionalTaxService],
    });
    service = TestBed.inject(SalaryCalculationService);
    taxService = TestBed.inject(TaxCalculationService);
    ptService = TestBed.inject(ProfessionalTaxService);
  });

  const base60L = (): SalaryCalculationInput => ({
    annualCtc: 6000000,
    basicPercent: 40,
    hraPercent: 60,
    state: 'Madhya Pradesh',
    taxRegime: 'NEW',
    financialYear: '2026-27',
    pfMode: 'STATUTORY_CEILING',
  });

  it('computes salary structure for ₹60L CTC (new regime, MP, statutory PF)', () => {
    const result = service.calculate(base60L());

    expect(result.annualBasic).toBe(2400000);
    expect(result.annualHra).toBe(1440000);
    expect(result.employerPf).toBe(21600);
    expect(result.employeePf).toBe(21600);
    expect(result.grossSalary).toBe(5978400);
    expect(result.annualSpecialAllowance).toBe(2138400);
    expect(result.professionalTax).toBe(2496);
    expect(result.standardDeduction).toBe(75000);
    expect(result.taxableIncome).toBe(5903400);

    // Tax must come from rules engine — verify progressive slab + surcharge + cess
    const rules = TaxRuleProvider.getRules('2026-27', 'NEW');
    const expectedBase = taxService.applySlabs(5903400, rules.slabs);
    expect(result.baseIncomeTax).toBe(Math.round(expectedBase));
    expect(result.baseIncomeTax).toBe(1351020);

    // 10% surcharge on total income > 50L
    expect(result.surcharge).toBe(135102);

    // 4% cess on (tax + surcharge)
    const expectedCess = Math.round((1351020 + 135102) * 0.04);
    expect(result.cess).toBe(expectedCess);

    const expectedTotalTax = Math.round(1351020 + 135102 + expectedCess);
    expect(result.totalIncomeTax).toBe(expectedTotalTax);

    // Take-home consistency: monthly === round(annual/12)
    const expectedAnnual =
      5978400 - 21600 - 2496 - expectedTotalTax;
    expect(result.annualTakeHome).toBe(expectedAnnual);
    expect(result.monthlyTakeHome).toBe(Math.round(expectedAnnual / 12));
  });

  it('does not subtract employee PF from CTC to form gross incorrectly', () => {
    const result = service.calculate(base60L());
    // Gross = CTC − employer PF only (no gratuity/insurance in this case)
    expect(result.grossSalary).toBe(result.annualCtc - result.employerPf);
    expect(result.grossSalary).not.toBe(result.annualCtc - result.employeePf - result.professionalTax);
  });

  it('supports ACTUAL_BASIC PF mode', () => {
    const result = service.calculate({
      ...base60L(),
      pfMode: 'ACTUAL_BASIC',
    });
    // Annual basic 24L → PF = 24L * 12% = 2,88,000
    expect(result.employeePf).toBe(288000);
    expect(result.employerPf).toBe(288000);
    expect(result.grossSalary).toBe(6000000 - 288000);
  });

  it('supports CUSTOM PF mode', () => {
    const result = service.calculate({
      ...base60L(),
      pfMode: 'CUSTOM',
      customMonthlyPfWage: 10000,
    });
    expect(result.employeePf).toBe(Math.round(10000 * 0.12 * 12));
  });

  it('returns 0 professional tax for Delhi', () => {
    const result = service.calculate({ ...base60L(), state: 'Delhi' });
    expect(result.professionalTax).toBe(0);
  });

  it('returns MP professional tax of ₹208/month for high salaries', () => {
    const pt = ptService.calculate('Madhya Pradesh', 500000, '2026-27');
    expect(pt.monthlyProfessionalTax).toBe(208);
    expect(pt.annualProfessionalTax).toBe(2496);
  });

  it('HRA exemption is zero when rent is zero (old regime)', () => {
    const ex = taxService.calculateHraExemption({
      annualHra: 1440000,
      annualBasic: 2400000,
      annualRentPaid: 0,
      isMetroCity: true,
    });
    expect(ex).toBe(0);
  });

  it('HRA exemption is min of three legs (metro)', () => {
    const ex = taxService.calculateHraExemption({
      annualHra: 1440000,
      annualBasic: 2400000,
      annualRentPaid: 600000,
      isMetroCity: true,
    });
    // rent - 10% basic = 600000 - 240000 = 360000
    // 50% basic = 1200000
    // HRA = 1440000 → min = 360000
    expect(ex).toBe(360000);
  });

  it('HRA exemption uses 40% for non-metro', () => {
    const ex = taxService.calculateHraExemption({
      annualHra: 500000,
      annualBasic: 1000000,
      annualRentPaid: 400000,
      isMetroCity: false,
    });
    // rent-10% = 300000; 40% basic = 400000; HRA = 500000 → 300000
    expect(ex).toBe(300000);
  });

  it('caps 80C at 1.5L under old regime', () => {
    const tax = taxService.calculateOldRegimeTax({
      grossSalary: 1500000,
      annualBasic: 600000,
      annualHra: 240000,
      annualProfessionalTax: 2400,
      regime: 'OLD',
      financialYear: '2026-27',
      deduction80C: 200000,
      annualRentPaid: 0,
    });
    // Taxable should reflect only 1.5L of 80C
    const withoutCap = taxService.calculateOldRegimeTax({
      grossSalary: 1500000,
      annualBasic: 600000,
      annualHra: 240000,
      annualProfessionalTax: 2400,
      regime: 'OLD',
      financialYear: '2026-27',
      deduction80C: 150000,
      annualRentPaid: 0,
    });
    expect(tax.taxableIncome).toBe(withoutCap.taxableIncome);
    expect(tax.chapterViaDeductions).toBe(150000);
  });

  it('new regime rebate zeros tax at low incomes (≤ ₹12L taxable)', () => {
    const result = service.calculate({
      annualCtc: 600000,
      basicPercent: 40,
      hraPercent: 50,
      state: 'Maharashtra',
      taxRegime: 'NEW',
      financialYear: '2026-27',
      pfMode: 'STATUTORY_CEILING',
    });
    expect(result.taxableIncome).toBeLessThanOrEqual(1200000);
    expect(result.totalIncomeTax).toBe(0);
  });

  it('validates empty / invalid inputs without NaN', () => {
    const result = service.calculate({
      annualCtc: Number.NaN as unknown as number,
      basicPercent: Number.POSITIVE_INFINITY as unknown as number,
      hraPercent: -10,
      state: '',
      taxRegime: 'NEW',
    });
    expect(Number.isFinite(result.annualTakeHome)).toBe(true);
    expect(result.annualBasic).toBeGreaterThanOrEqual(0);
    expect(result.grossSalary).toBeGreaterThanOrEqual(0);
  });

  const ctcs = [
    600000, 800000, 1200000, 1500000, 2000000, 3000000, 5000000, 6000000, 10000000,
  ];

  for (const ctc of ctcs) {
    it(`NEW regime structure is consistent for CTC=${ctc}`, () => {
      const r = service.calculate({
        annualCtc: ctc,
        basicPercent: 40,
        hraPercent: 50,
        state: 'Maharashtra',
        taxRegime: 'NEW',
        financialYear: '2026-27',
        pfMode: 'STATUTORY_CEILING',
      });
      expect(r.annualBasic + r.annualHra + r.annualSpecialAllowance).toBe(r.grossSalary);
      expect(r.grossSalary + r.employerPf).toBe(r.annualCtc);
      expect(r.monthlyTakeHome).toBe(Math.round(r.annualTakeHome / 12));
      expect(r.totalEmployeeDeductions).toBe(
        r.employeePf + r.professionalTax + r.totalIncomeTax
      );
      expect(r.annualTakeHome).toBe(r.grossSalary - r.totalEmployeeDeductions);
    });

    it(`OLD regime structure is consistent for CTC=${ctc}`, () => {
      const r = service.calculate({
        annualCtc: ctc,
        basicPercent: 40,
        hraPercent: 50,
        state: 'Karnataka',
        taxRegime: 'OLD',
        financialYear: '2026-27',
        pfMode: 'STATUTORY_CEILING',
        annualRentPaid: Math.round(ctc * 0.1),
        isMetroCity: false,
        deduction80C: 150000,
        deduction80D: 25000,
      });
      expect(r.annualBasic + r.annualHra + r.annualSpecialAllowance).toBe(r.grossSalary);
      expect(r.monthlyTakeHome).toBe(Math.round(r.annualTakeHome / 12));
      expect(r.totalIncomeTax).toBeGreaterThanOrEqual(0);
    });
  }

  it('tax slabs boundary: income just above ₹4L under 2026-27 new', () => {
    const rules = TaxRuleProvider.getRules('2026-27', 'NEW');
    expect(taxService.applySlabs(400000, rules.slabs)).toBe(0);
    expect(taxService.applySlabs(400001, rules.slabs)).toBeCloseTo(0.05, 5);
    expect(taxService.applySlabs(800000, rules.slabs)).toBe(20000);
  });

  it('uses versioned tax rules for 2025-26 vs 2026-27', () => {
    const a = TaxRuleProvider.getRules('2025-26', 'NEW');
    const b = TaxRuleProvider.getRules('2026-27', 'NEW');
    expect(a.slabs[0].upTo).toBe(300000);
    expect(b.slabs[0].upTo).toBe(400000);
  });

  describe('required test case: ₹8,99,999 CTC, 45% basic, 55% HRA, Haryana, NEW, Actual Basic PF', () => {
    const scenario = (): SalaryCalculationInput => ({
      annualCtc: 899999,
      basicPercent: 45,
      hraPercent: 55,
      state: 'Haryana',
      taxRegime: 'NEW',
      financialYear: '2026-27',
      pfMode: 'ACTUAL_BASIC',
    });

    it('computes basic, HRA, employer/employee PF, gross, special allowance as specified', () => {
      const r = service.calculate(scenario());

      expect(r.annualBasic).toBe(405000);
      expect(r.annualHra).toBe(222750);
      expect(r.employerPf).toBe(48600);
      expect(r.employeePf).toBe(48600);
      expect(r.grossSalary).toBe(851399);
      expect(r.annualSpecialAllowance).toBe(223649);
    });

    it('uses state-wise PT (Haryana = nil)', () => {
      const r = service.calculate(scenario());
      expect(r.professionalTax).toBe(0);
      expect(r.monthlyProfessionalTax).toBe(0);
    });

    it('zeros income tax via the tax engine (rebate), not by hardcoding', () => {
      const r = service.calculate(scenario());
      expect(r.taxableIncome).toBe(776399);
      expect(r.baseIncomeTax).toBeGreaterThan(0);
      expect(r.rebate).toBe(r.baseIncomeTax);
      expect(r.totalIncomeTax).toBe(0);
      expect(r.cess).toBe(0);
    });

    it('reconciles CTC, gross, components and take-home', () => {
      const r = service.calculate(scenario());

      expect(r.annualBasic + r.annualHra + r.annualSpecialAllowance).toBe(r.grossSalary);
      expect(r.grossSalary + r.employerPf).toBe(r.annualCtc);
      expect(r.totalEmployeeDeductions).toBe(
        r.employeePf + r.professionalTax + r.totalIncomeTax
      );
      expect(r.annualTakeHome).toBe(r.grossSalary - r.totalEmployeeDeductions);
    });

    it('produces the expected annual and monthly take-home', () => {
      const r = service.calculate(scenario());
      expect(r.annualTakeHome).toBe(802799);
      expect(r.monthlyTakeHome).toBe(Math.round(802799 / 12));
      expect(r.monthlyTakeHome).toBe(66900);
    });

    it('keeps employer PF and employee PF as separate result fields', () => {
      const r = service.calculate(scenario());
      // Both exist as distinct fields on the result (not one reused for both roles).
      expect(r).toHaveProperty('employerPf');
      expect(r).toHaveProperty('employeePf');
      // Employer PF is part of the CTC side; employee PF is part of the deduction side.
      expect(r.grossSalary + r.employerPf).toBe(r.annualCtc);
      expect(r.totalEmployeeDeductions).toBe(
        r.employeePf + r.professionalTax + r.totalIncomeTax
      );
      expect(r.annualTakeHome).toBe(
        r.grossSalary - r.employeePf - r.professionalTax - r.totalIncomeTax
      );
    });
  });

  describe('H9: rule-driven engine — boundaries, marginal relief, versioning, No PF, errors', () => {
    const newRegime = (gross: number, fy: '2025-26' | '2026-27' | '2027-28' = '2026-27') =>
      taxService.calculateNewRegimeTax({
        grossSalary: gross,
        annualBasic: 0,
        annualHra: 0,
        annualProfessionalTax: 0,
        regime: 'NEW',
        financialYear: fy,
      });

    it('surcharge threshold boundary at ₹50L (NEW, 2026-27): below → no surcharge', () => {
      // gross = 50,74,999 → taxable = 49,99,999 (< 50L → no surcharge)
      const below = newRegime(5074999);
      expect(below.taxableIncome).toBe(4999999);
      expect(below.surcharge).toBe(0);
      expect(below.marginalRelief).toBe(0);
    });

    it('surcharge threshold boundary at ₹50L: just above → surcharge + marginal relief', () => {
      // gross = 50,75,100 → taxable = 50,00,100 (just above 50L)
      const just = newRegime(5075100);
      expect(just.taxableIncome).toBe(5000100);
      expect(just.surcharge).toBeGreaterThan(0);
      expect(just.marginalRelief).toBeGreaterThan(0);
      // Marginal relief must cap (tax + surcharge) at taxAtThreshold + (income - threshold)
      const rules = TaxRuleProvider.getRules('2026-27', 'NEW');
      const taxAtThreshold = taxService.applySlabs(5000000, rules.slabs);
      const maxAllowed = taxAtThreshold + (just.taxableIncome - 5000000);
      const taxPlusSurcharge = just.baseTax - just.rebate + just.surcharge;
      expect(taxPlusSurcharge).toBeLessThanOrEqual(maxAllowed + 1); // ±1 rounding
    });

    it('surcharge threshold boundary at ₹1Cr (NEW, 2026-27): below = 10%, above = 15% with marginal relief', () => {
      // taxable just below 1Cr → 10% surcharge, no relief at the 1Cr boundary
      const below = newRegime(10000000 + 75000 - 1); // taxable = 99,99,999
      expect(below.surcharge).toBe(Math.round((below.baseTax - below.rebate) * 0.1));
      expect(below.marginalRelief).toBe(0);
      // taxable just above 1Cr → 15% rate, but marginal relief collapses surcharge to ₹1
      const above = newRegime(10000000 + 75000 + 1); // taxable = 1,00,00,001
      const rules = TaxRuleProvider.getRules('2026-27', 'NEW');
      const taxAtThreshold = taxService.applySlabs(10000000, rules.slabs); // no rebate at 1Cr
      const maxAllowed = taxAtThreshold + (above.taxableIncome - 10000000);
      const taxPlusSurcharge = above.baseTax - above.rebate + above.surcharge;
      expect(above.marginalRelief).toBeGreaterThan(0);
      expect(taxPlusSurcharge).toBeLessThanOrEqual(maxAllowed + 1); // ±1 rounding
    });

    it('surcharge threshold boundary at ₹2Cr (NEW, 2026-27): below = 15%, above = 25% (capped) with marginal relief', () => {
      const below = newRegime(20000000 + 75000 - 1); // taxable = 1,99,99,999
      expect(below.surcharge).toBe(Math.round((below.baseTax - below.rebate) * 0.15));
      expect(below.marginalRelief).toBe(0);
      // just above 2Cr → 25% rate (capped), marginal relief collapses surcharge
      const above = newRegime(20000000 + 75000 + 1); // taxable = 2,00,00,001
      const rules = TaxRuleProvider.getRules('2026-27', 'NEW');
      const taxAtThreshold = taxService.applySlabs(20000000, rules.slabs);
      const maxAllowed = taxAtThreshold + (above.taxableIncome - 20000000);
      const taxPlusSurcharge = above.baseTax - above.rebate + above.surcharge;
      expect(above.marginalRelief).toBeGreaterThan(0);
      expect(taxPlusSurcharge).toBeLessThanOrEqual(maxAllowed + 1);
    });

    it('marginal relief is zero far above the threshold (the ₹90L case)', () => {
      const r = newRegime(8998830); // taxable = 89,23,830
      expect(r.marginalRelief).toBe(0);
      expect(r.surcharge).toBe(Math.round((r.baseTax - r.rebate) * 0.1));
    });

    it('parameterized salary sweep — progressive tax monotonic and consistent', () => {
      const ctcs = [
        100000, 300000, 400000, 800000, 1200000, 1600000, 2000000,
        2400000, 2500000, 5000000, 5000001, 9000990, 10000000, 20000000, 50000000,
      ];
      for (const ctc of ctcs) {
        const r = service.calculate({
          annualCtc: ctc,
          basicPercent: 40,
          hraPercent: 50,
          state: 'Maharashtra',
          taxRegime: 'NEW',
          financialYear: '2026-27',
          pfMode: 'STATUTORY_CEILING',
        });
        // structural invariants
        expect(r.annualBasic + r.annualHra + r.annualSpecialAllowance).toBe(r.grossSalary);
        expect(r.grossSalary + r.employerPf).toBe(r.annualCtc);
        expect(r.monthlyTakeHome).toBe(Math.round(r.annualTakeHome / 12));
        expect(r.totalEmployeeDeductions).toBe(r.employeePf + r.professionalTax + r.totalIncomeTax);
        expect(r.totalIncomeTax).toBeGreaterThanOrEqual(0);
        // progressive: effective rate must never exceed the top marginal rate (30% + surcharge + cess)
        if (r.taxableIncome > 0) {
          const effectiveRate = r.totalIncomeTax / r.taxableIncome;
          expect(effectiveRate).toBeLessThanOrEqual(0.30 * 1.25 * 1.04 + 1e-6);
        }
        // cess is exactly 4% of (taxAfterRebate + surcharge), within rounding
        if (r.baseIncomeTax - r.rebate + r.surcharge > 0) {
          expect(r.cess).toBe(
            Math.round((r.baseIncomeTax - r.rebate + r.surcharge) * 0.04)
          );
        }
      }
    });

    it('No PF mode: employer and employee PF are both zero, gross = CTC', () => {
      const r = service.calculate({
        annualCtc: 1200000,
        basicPercent: 40,
        hraPercent: 50,
        state: 'Maharashtra',
        taxRegime: 'NEW',
        financialYear: '2026-27',
        pfMode: 'NO_PF',
      });
      expect(r.employerPf).toBe(0);
      expect(r.employeePf).toBe(0);
      expect(r.grossSalary).toBe(r.annualCtc);
      expect(r.totalEmployeeDeductions).toBe(r.professionalTax + r.totalIncomeTax);
    });

    it('missing rule → TaxRulesUnavailableError, not silent fallback', () => {
      expect(() => TaxRuleProvider.getRules('2099-00' as any, 'NEW')).toThrow();
      expect(() => TaxRuleProvider.getPfRules('2099-00' as any)).toThrow();
      // The engine surfaces the error rather than computing with a wrong year
      expect(() =>
        service.calculate({
          annualCtc: 1000000,
          basicPercent: 40,
          hraPercent: 50,
          state: 'Maharashtra',
          taxRegime: 'NEW',
          financialYear: '2099-00' as any,
        })
      ).toThrow();
    });

    it('future tax year 2027-28 works through the same engine without code changes', () => {
      const r = service.calculate({
        annualCtc: 1200000,
        basicPercent: 40,
        hraPercent: 50,
        state: 'Maharashtra',
        taxRegime: 'NEW',
        financialYear: '2027-28',
        pfMode: 'STATUTORY_CEILING',
      });
      expect(r.financialYear).toBe('2027-28');
      expect(r.legalFramework).toBe('Income-tax Act, 2025');
      expect(r.ruleVersion).toContain('2027-28');
      // 2027-28 stub uses the same slabs as 2026-27, so tax must match
      const r26 = service.calculate({
        annualCtc: 1200000,
        basicPercent: 40,
        hraPercent: 50,
        state: 'Maharashtra',
        taxRegime: 'NEW',
        financialYear: '2026-27',
        pfMode: 'STATUTORY_CEILING',
      });
      expect(r.totalIncomeTax).toBe(r26.totalIncomeTax);
    });

    it('result exposes auditability fields (taxYear, legalFramework, ruleVersion)', () => {
      const r = service.calculate({
        annualCtc: 9000990,
        basicPercent: 50,
        hraPercent: 50,
        state: 'Punjab',
        taxRegime: 'NEW',
        financialYear: '2026-27',
        pfMode: 'CUSTOM',
        customMonthlyPfWage: 1500,
      });
      expect(r.financialYear).toBe('2026-27');
      expect(r.legalFramework).toBe('Income-tax Act, 2025');
      expect(r.ruleVersion).toBe('2026-27-v1');
      expect(r.tax.taxYear).toBe('2026-27');
      expect(r.tax.legalFramework).toBe('Income-tax Act, 2025');
    });

    it('regression: ₹90,00,990 CTC, 50% basic, 50% HRA, Punjab, NEW, custom PF 1500', () => {
      const r = service.calculate({
        annualCtc: 9000990,
        basicPercent: 50,
        hraPercent: 50,
        state: 'Punjab',
        taxRegime: 'NEW',
        financialYear: '2026-27',
        pfMode: 'CUSTOM',
        customMonthlyPfWage: 1500,
      });
      // salary structure (derived, not hardcoded in engine)
      expect(r.annualBasic).toBe(4500495);
      expect(r.annualHra).toBe(2250248);
      expect(r.employerPf).toBe(2160);
      expect(r.employeePf).toBe(2160);
      expect(r.grossSalary).toBe(8998830);
      expect(r.annualSpecialAllowance).toBe(2248087);
      expect(r.professionalTax).toBe(0); // Punjab = nil
      // tax (derived from rules engine)
      expect(r.standardDeduction).toBe(75000);
      expect(r.taxableIncome).toBe(8923830);
      expect(r.baseIncomeTax).toBe(2257149);
      expect(r.rebate).toBe(0);
      expect(r.surcharge).toBe(225715);
      expect(r.marginalRelief).toBe(0);
      expect(r.cess).toBe(99315);
      expect(r.totalIncomeTax).toBe(2582178);
      // take-home
      expect(r.totalEmployeeDeductions).toBe(2584338);
      expect(r.annualTakeHome).toBe(6414492);
      expect(r.monthlyTakeHome).toBe(534541);
      // CTC reconciliation
      expect(r.grossSalary + r.employerPf).toBe(r.annualCtc);
      expect(r.annualBasic + r.annualHra + r.annualSpecialAllowance).toBe(r.grossSalary);
      expect(r.annualTakeHome).toBe(
        r.grossSalary - r.employeePf - r.professionalTax - r.totalIncomeTax
      );
    });
  });
});
