import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  FinancialYear,
  PfMode,
  SalaryCalculationResult,
  TaxRegime,
} from '../../core/salary-calculator/models';
import { SalaryCalculationService } from '../../core/salary-calculator/salary-calculation.service';
import { TaxCalculationService } from '../../core/salary-calculator/tax-calculation.service';
import { DEFAULT_FINANCIAL_YEAR, TaxRuleProvider } from '../../core/salary-calculator/tax-rules';
import { TaxRulesUnavailableError } from '../../core/salary-calculator/models';

@Component({
  selector: 'app-salary',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './salary.component.html',
  styleUrl: './salary.component.scss',
})
export class SalaryComponent {
  private readonly salaryCalc = inject(SalaryCalculationService);
  private readonly taxCalc = inject(TaxCalculationService);

  showDeductions = false;

  readonly indianStates = [
    'Maharashtra',
    'Karnataka',
    'Tamil Nadu',
    'West Bengal',
    'Gujarat',
    'Telangana',
    'Andhra Pradesh',
    'Kerala',
    'Madhya Pradesh',
    'Rajasthan',
    'Delhi',
    'Uttar Pradesh',
    'Haryana',
    'Punjab',
    'Odisha',
    'Bihar',
    'Assam',
    'Jharkhand',
    'Chhattisgarh',
    'Uttarakhand',
    'Himachal Pradesh',
    'Goa',
  ];

  currentView: 'start' | 'calculator' = 'start';

  annualCTC: number = 600000;
  basicPercent: number = 39;
  hraPercent: number = 50;
  selectedState: string = 'Maharashtra';
  taxRegime: TaxRegime = 'NEW';
  financialYear: FinancialYear = DEFAULT_FINANCIAL_YEAR;
  pfMode: PfMode = 'STATUTORY_CEILING';
  customMonthlyPfWage: number = 15000;

  /** Supported tax years, sourced from the rule registry (not hardcoded in UI). */
  readonly supportedTaxYears: FinancialYear[] = TaxRuleProvider.supportedYears();
  /** Error message when rules are unavailable for the selected tax year. */
  rulesError: string | null = null;

  // Old-regime optional inputs
  annualRentPaid: number = 0;
  isMetroCity: boolean = false;
  deduction80C: number = 0;
  deduction80D: number = 0;
  deduction80CCD1B: number = 0;
  deduction80E: number = 0;
  deduction80G: number = 0;
  homeLoanInterest: number = 0;
  otherEligibleDeductions: number = 0;

  /** Single source of truth for right-side slip + PDF */
  result: SalaryCalculationResult | null = null;

  // Display aliases (bound in template for compatibility)
  get basicPay(): number {
    return this.result?.annualBasic ?? 0;
  }
  get hra(): number {
    return this.result?.annualHra ?? 0;
  }
  get allowances(): number {
    return this.result?.annualSpecialAllowance ?? 0;
  }
  get grossEarnings(): number {
    return this.result?.grossSalary ?? 0;
  }
  get employeePF(): number {
    return this.result?.employeePf ?? 0;
  }
  get employeePT(): number {
    return this.result?.professionalTax ?? 0;
  }
  get incomeTax(): number {
    return this.result?.totalIncomeTax ?? 0;
  }
  get totalAnnualDeductions(): number {
    return this.result?.totalEmployeeDeductions ?? 0;
  }
  get netInHand(): number {
    return this.result?.annualTakeHome ?? 0;
  }
  get monthlyTakeHome(): number {
    return this.result?.monthlyTakeHome ?? 0;
  }

  /** Old-regime Chapter VI-A limits, resolved from the selected tax year's rules. */
  private get oldRegimeLimits() {
    return TaxRuleProvider.getRules(this.financialYear, 'OLD').limits ?? {
      section80C: 150000,
      section80DSelf: 25000,
      section80CCD1B: 50000,
      homeLoanInterest: 200000,
      otherEligible: 500000,
    };
  }

  get elig80C() {
    return this.taxCalc.getDeductionEligibility(this.deduction80C, this.oldRegimeLimits.section80C);
  }
  get elig80D() {
    return this.taxCalc.getDeductionEligibility(this.deduction80D, this.oldRegimeLimits.section80DSelf);
  }
  get elig80CCD1B() {
    return this.taxCalc.getDeductionEligibility(this.deduction80CCD1B, this.oldRegimeLimits.section80CCD1B);
  }
  get eligHomeLoan() {
    return this.taxCalc.getDeductionEligibility(this.homeLoanInterest, this.oldRegimeLimits.homeLoanInterest);
  }

  ngOnInit(): void {
    this.calculateDetails();
  }

  proceedToDetails(): void {
    this.currentView = 'calculator';
    this.calculateDetails();
  }

  setTaxRegime(regime: TaxRegime): void {
    this.taxRegime = regime;
    if (regime === 'OLD') {
      this.showDeductions = true;
    }
    this.calculateDetails();
  }

  sliderTrackStyle(value: number, min: number, max: number): string {
    const pct = ((value - min) / (max - min)) * 100;
    return `linear-gradient(to right, #233388 0%, #233388 ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`;
  }

  calculateDetails(): void {
    try {
      this.result = this.salaryCalc.calculate({
        annualCtc: this.annualCTC,
        basicPercent: this.basicPercent,
        hraPercent: this.hraPercent,
        state: this.selectedState,
        taxRegime: this.taxRegime,
        financialYear: this.financialYear,
        pfMode: this.pfMode,
        customMonthlyPfWage: this.customMonthlyPfWage,
        annualRentPaid: this.annualRentPaid,
        isMetroCity: this.isMetroCity,
        deduction80C: this.deduction80C,
        deduction80D: this.deduction80D,
        deduction80CCD1B: this.deduction80CCD1B,
        deduction80E: this.deduction80E,
        deduction80G: this.deduction80G,
        homeLoanInterest: this.homeLoanInterest,
        otherEligibleDeductions: this.otherEligibleDeductions,
      });
      this.rulesError = null;
    } catch (err) {
      if (err instanceof TaxRulesUnavailableError) {
        this.result = null;
        this.rulesError = err.message;
      } else {
        throw err;
      }
    }
  }

  downloadSummaryPdf(): void {
    const element = document.getElementById('salary-summary-card');
    if (!element) {
      return;
    }

    html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    })
      .then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 170;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        const xOffset = (210 - imgWidth) / 2;
        pdf.addImage(imgData, 'PNG', xOffset, 20, imgWidth, imgHeight);
        pdf.save(`Salary_Breakup_CTC_${this.annualCTC || 0}.pdf`);
      })
      .catch((error) => {
        console.error('Error generating salary summary PDF', error);
      });
  }
}
