import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HrComplianceReportComponent } from './hr-compliance-report.component';
import { ComplianceCheckResponse, SectionAnswerInsight } from './models';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type ComplianceView = 'assessment' | 'details' | 'audit' | 'report';
type AnswerType = 'YES' | 'NO' | 'NOT_SURE' | 'NOT_APPLICABLE';

interface AuditQuestion {
  id: string;
  text: string;
}

interface AuditSection {
  title: string;
  questions: AuditQuestion[];
}

interface AuditFormData {
  companyName: string;
  industryType: string;
  companySize: string;
  location: string;
  employeeCount: string;
  businessType: string;
  dedicatedHr: 'YES' | 'NO';
  payrollSoftware: 'YES' | 'NO';
  fullName: string;
  email: string;
  phone: string;
}

@Component({
  selector: 'app-hr-compliance',
  standalone: true,
  imports: [CommonModule, FormsModule, HrComplianceReportComponent],
  templateUrl: './hr-compliance.html',
  styleUrl: './hr-compliance.scss',
})
export class HrCompliance implements OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly http = inject(HttpClient);
  currentView: ComplianceView = 'assessment';
  currentSectionIndex = 0;
  /** Elapsed time on the current section (resets when section changes). */
  sectionElapsedSeconds = 0;
  /** Total elapsed time since audit started (until complete / cancel). */
  totalAuditElapsedSeconds = 0;
  readonly sectionTimeLimitSeconds = 120;
  private timerRef: ReturnType<typeof setInterval> | null = null;
  private autoNextRef: ReturnType<typeof setTimeout> | null = null;
  popupMessage: string | null = null;
  popupTimeout: ReturnType<typeof setTimeout> | null = null;
  showCancelConfirm = false;
  showSubmitConfirm = false;
  answers: Record<string, AnswerType> = {};
  reportNotice = '';
  result: ComplianceCheckResponse | null = null;
  sectionDetailsExpanded = true;
  localSectionInsights: SectionAnswerInsight[] = [];
  readonly options: Array<{ label: string; value: AnswerType }> = [
    { label: 'Yes', value: 'YES' },
    { label: 'No', value: 'NO' },
    { label: 'Not Sure', value: 'NOT_SURE' },
    { label: 'Not Applicable', value: 'NOT_APPLICABLE' },
  ];
  readonly industryOptions = ['IT Services', 'Manufacturing', 'Healthcare', 'Retail', 'Consulting'];
  readonly companySizeOptions = ['1-10', '11-50', '51-200', '201-500', '500+'];
  readonly businessTypeOptions = ['Private Limited', 'Public Limited', 'Partnership', 'Startup'];
  readonly sections: AuditSection[] = [
    {
      title: 'PF Compliance',
      questions: [
        { id: 'pf-1', text: 'Are you registered for Provident Fund (EPFO)?' },
        { id: 'pf-2', text: 'Are PF contributions (employer & employee) deposited by the 15th of every month?' },
      ],
    },
    {
      title: 'ESIC Compliance',
      questions: [
        { id: 'esic-1', text: 'Are you registered for ESIC (if applicable)?' },
        { id: 'esic-2', text: 'Are ESIC contributions deposited by the 15th of every month?' },
      ],
    },
    {
      title: 'Payroll & Salary',
      questions: [
        { id: 'payroll-1', text: 'Is salary disbursed on or before the 7th/10th of every month?' },
        { id: 'payroll-2', text: 'Are minimum wages being paid as per the latest state notifications?' },
      ],
    },
    {
      title: 'Income Tax / TDS',
      questions: [
        { id: 'tds-1', text: 'Is TDS deducted accurately on employee salaries?' },
        { id: 'tds-2', text: 'Are quarterly TDS returns (Form 24Q) filed on time?' },
      ],
    },
    {
      title: 'Employee Records',
      questions: [
        { id: 'records-1', text: 'Are employee appointment letters and ID proofs maintained?' },
        { id: 'records-2', text: 'Is a digital or physical register of employees maintained?' },
      ],
    },
    {
      title: 'Workplace & HR Policies',
      questions: [
        { id: 'policy-1', text: 'Do you have an active POSH (Prevention of Sexual Harassment) policy?' },
        { id: 'policy-2', text: 'Are standard leave policies (Privilege, Sick, Casual) clearly defined?' },
      ],
    },
    {
      title: 'Risk & Audit Readiness',
      questions: [
        { id: 'risk-1', text: 'Is a full and final settlement process defined for exits?' },
        { id: 'risk-2', text: 'Are compliance records audit-ready for the last 3 financial years?' },
      ],
    },
  ];
  formData: AuditFormData = {
    companyName: 'Fabhr',
    industryType: 'IT Services',
    companySize: '',
    location: '',
    employeeCount: '',
    businessType: '',
    dedicatedHr: 'NO',
    payrollSoftware: 'NO',
    fullName: '',
    email: '',
    phone: '',
  };

  get currentSection(): AuditSection {
    return this.sections[this.currentSectionIndex];
  }

  get isLastSection(): boolean {
    return this.currentSectionIndex === this.sections.length - 1;
  }

  /** Overall audit progress by answered questions (smooth tracker). */
  get overallQuestionProgressPercent(): number {
    const totalQuestions = this.sections.reduce((n, s) => n + s.questions.length, 0);
    if (!totalQuestions) {
      return 0;
    }
    let answered = 0;
    for (const section of this.sections) {
      for (const q of section.questions) {
        if (this.answers[q.id]) {
          answered += 1;
        }
      }
    }
    return Math.round((answered / totalQuestions) * 100);
  }

  get sectionTimeText(): string {
    return this.formatDuration(this.sectionElapsedSeconds);
  }

  get totalAuditTimeText(): string {
    return this.formatDuration(this.totalAuditElapsedSeconds);
  }

  private formatDuration(totalSeconds: number): string {
    const mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const ss = String(totalSeconds % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  get canStartAudit(): boolean {
    return Boolean(
      this.formData.companyName.trim() &&
      this.formData.industryType &&
      this.formData.companySize &&
      this.formData.location.trim() &&
      this.formData.employeeCount.trim() &&
      this.formData.businessType &&
      this.formData.fullName.trim() &&
      this.formData.email.trim(),
    );
  }

  get canCompleteAudit(): boolean {
    return this.currentSection.questions.every((q) => Boolean(this.answers[q.id]));
  }

  get effectiveSectionScores(): Array<{ sectionName: string; score: number | null }> {
    return this.localSectionInsights.map((item) => ({
      sectionName: item.sectionName,
      score: item.score,
    }));
  }

  get effectiveOverallScore(): number {
    if (!this.localSectionInsights.length) {
      return 0;
    }
    const total = this.localSectionInsights.reduce((sum, item) => sum + item.score, 0);
    return Math.round(total / this.localSectionInsights.length);
  }

  get effectiveRiskCategory(): string {
    if (this.effectiveOverallScore >= 75) {
      return 'Low Risk';
    }
    if (this.effectiveOverallScore >= 45) {
      return 'Medium Risk';
    }
    return 'High Risk';
  }

  get scoreRingStyle(): string {
    const score = Math.max(0, Math.min(100, this.effectiveOverallScore));
    return `conic-gradient(from -90deg, #ef5b6b 0deg, #f08f65 ${score * 1.2}deg, #eceff4 ${score * 3.6}deg 360deg)`;
  }

  proceedToDetails(): void {
    this.currentView = 'details';
  }

  startAudit(): void {
    if (!this.canStartAudit) {
      return;
    }
    this.currentSectionIndex = 0;
    this.answers = {};
    this.result = null;
    this.localSectionInsights = [];
    this.currentView = 'audit';
    this.startTimer();
  }

  goBackToAssessment(): void {
    this.currentView = 'assessment';
  }

  selectAnswer(questionId: string, answer: AnswerType): void {
    this.answers[questionId] = answer;

    this.showPopup(answer);

    if (this.isCurrentSectionComplete() && !this.isLastSection) {
      this.goToSection(this.currentSectionIndex + 1);
    }
  }

  showPopup(answer: AnswerType): void {
    if (this.popupTimeout) {
      clearTimeout(this.popupTimeout);
    }
    
    switch(answer) {
      case 'YES':
        this.popupMessage = 'Excellent! You\'re strengthening compliance 🚀';
        break;
      case 'NO':
        this.popupMessage = 'We can help you bridge this compliance gap 🛠️';
        break;
      case 'NOT_SURE':
        this.popupMessage = 'No worries, we\'ll review this together 🤝';
        break;
      case 'NOT_APPLICABLE':
        this.popupMessage = 'Noted! Moving right along ✅';
        break;
    }

    this.popupTimeout = setTimeout(() => {
      this.popupMessage = null;
      this.cdr.detectChanges();
    }, 3000);
  }

  previousSection(): void {
    if (this.currentSectionIndex > 0) {
      this.goToSection(this.currentSectionIndex - 1);
    }
  }

  nextSection(): void {
    if (!this.isLastSection) {
      this.goToSection(this.currentSectionIndex + 1);
    }
  }

  isSelected(questionId: string, option: AnswerType): boolean {
    return this.answers[questionId] === option;
  }

  onCancelAuditClicked(): void {
    this.showCancelConfirm = true;
  }

  confirmCancelAudit(): void {
    this.showCancelConfirm = false;
    this.restartAuditFlow();
  }

  cancelCancelAudit(): void {
    this.showCancelConfirm = false;
  }

  onCompleteAuditClicked(): void {
    this.showSubmitConfirm = true;
  }

  confirmSubmitAudit(): void {
    this.showSubmitConfirm = false;
    this.completeAudit();
  }

  cancelSubmitAudit(): void {
    this.showSubmitConfirm = false;
  }

  completeAudit(): void {
    if (!this.canCompleteAudit) {
      return;
    }

    this.stopTimer();
    this.localSectionInsights = this.buildInsights();
    const missingItems = this.sections.flatMap((section) =>
      section.questions
        .filter((question) => this.answers[question.id] === 'NO')
        .map((question) => `${section.title}: ${question.text}`),
    );

    this.result = {
      overallScore: this.effectiveOverallScore,
      riskCategory: this.effectiveRiskCategory,
      sectionScores: this.effectiveSectionScores,
      missingItems,
      recommendations: missingItems.length
        ? [
          'Prioritize all unanswered/non-compliant controls immediately.',
          'Assign owners and target dates for each gap.',
          'Upload supporting records for verification.',
        ]
        : ['Compliance looks healthy. Continue monthly monitoring.'],
      criticalWarnings: missingItems.slice(0, 3),
      fabhrCta: {
        message: 'Audit complete. Export and share this report with stakeholders.',
        primaryButtonLabel: 'Export Report',
        secondaryButtonLabel: 'Start New Audit',
        primaryActionHint: 'Report export initiated.',
        secondaryActionHint: 'Ready for a new run.',
      },
    };

    const payload = {
      companyName: this.formData.companyName,
      industryType: this.formData.industryType,
      companySize: this.formData.companySize,
      location: this.formData.location,
      numberOfEmployees: parseInt(this.formData.employeeCount, 10) || 0,
      businessType: this.formData.businessType,
      dedicatedHrDepartment: this.formData.dedicatedHr === 'YES',
      usePayrollSoftware: this.formData.payrollSoftware === 'YES',
      fullName: this.formData.fullName,
      email: this.formData.email,
      phone: this.formData.phone,
      pfRegistered: this.answers['pf-1'],
      pfDepositedOnTime: this.answers['pf-2'],
      esicRegistered: this.answers['esic-1'],
      esicDepositedOnTime: this.answers['esic-2'],
      salaryDisbursedOnTime: this.answers['payroll-1'],
      minimumWagesPaid: this.answers['payroll-2'],
      tdsDeducted: this.answers['tds-1'],
      tdsReturnsFiled: this.answers['tds-2'],
      appointmentLettersMaintained: this.answers['records-1'],
      employeeRegisterMaintained: this.answers['records-2'],
      poshPolicy: this.answers['policy-1'],
      leavePoliciesDefined: this.answers['policy-2'],
      fnfProcessDefined: this.answers['risk-1'],
      auditRecordsReady: this.answers['risk-2'],
      overallCompliancePercentage: this.effectiveOverallScore,
      overallScore: this.effectiveOverallScore
    };

    // Proceed immediately
    this.reportNotice = 'Audit completed. Saving data...';
    this.currentView = 'report';
    this.cdr.detectChanges();

    this.http.post('http://localhost:8080/api/hr-compliance/audit', payload).subscribe({
      next: (response) => {
        console.log('Audit submitted successfully', response);
        this.reportNotice = 'Audit completed successfully.';
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error submitting audit', error);
        this.reportNotice = 'Audit completed, but failed to save data.';
        this.cdr.detectChanges();
      }
    });
  }

  restartAuditFlow(): void {
    this.currentView = 'assessment';
    this.currentSectionIndex = 0;
    this.answers = {};
    this.result = null;
    this.localSectionInsights = [];
    this.stopTimer();
  }

  viewFullReport(): void {
    this.reportNotice = 'Full report is shown below.';
  }

  toggleSectionDetails(): void {
    this.sectionDetailsExpanded = !this.sectionDetailsExpanded;
  }

  printReport(): void {
    window.print();
  }

  exportReportJson(): void {
    if (!this.result) {
      return;
    }
    const element = document.getElementById('report-content-to-export');
    if (!element) {
      return;
    }

    const prevNotice = this.reportNotice;
    this.reportNotice = 'Generating PDF...';
    
    html2canvas(element, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`Compliance_Report_${this.formData.companyName}.pdf`);
      this.reportNotice = prevNotice;
      this.cdr.detectChanges();
    }).catch(error => {
      console.error('Error generating PDF', error);
      this.reportNotice = 'Failed to generate PDF.';
      this.cdr.detectChanges();
    });
  }

  buildActionPlan(): void {
    this.reportNotice = 'Action plan prepared based on current audit.';
  }

  runPrimaryAssistAction(): void {
    this.reportNotice = 'Report export initiated.';
  }

  runSecondaryAssistAction(): void {
    this.restartAuditFlow();
  }

  ngOnDestroy(): void {
    this.stopTimer();
    if (this.autoNextRef) {
      clearTimeout(this.autoNextRef);
    }
  }

  private startTimer(): void {
    this.stopTimer();
    this.sectionElapsedSeconds = 0;
    this.totalAuditElapsedSeconds = 0;
    this.timerRef = setInterval(() => {
      this.sectionElapsedSeconds += 1;
      this.totalAuditElapsedSeconds += 1;
      this.cdr.detectChanges();
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerRef) {
      clearInterval(this.timerRef);
      this.timerRef = null;
    }
  }

  private goToSection(index: number): void {
    if (index < 0 || index >= this.sections.length) {
      return;
    }
    if (this.autoNextRef) {
      clearTimeout(this.autoNextRef);
      this.autoNextRef = null;
    }
    this.currentSectionIndex = index;
    this.sectionElapsedSeconds = 0;
  }

  private isCurrentSectionComplete(): boolean {
    return this.currentSection.questions.every((q) => Boolean(this.answers[q.id]));
  }

  private buildInsights(): SectionAnswerInsight[] {
    return this.sections.map((section) => {
      const sectionAnswers = section.questions
        .map((question) => this.answers[question.id])
        .filter((answer): answer is AnswerType => Boolean(answer));
      const yesCount = sectionAnswers.filter((answer) => answer === 'YES').length;
      const noCount = sectionAnswers.filter((answer) => answer === 'NO').length;
      const notSureCount = sectionAnswers.filter((answer) => answer === 'NOT_SURE').length;
      const notApplicableCount = sectionAnswers.filter((answer) => answer === 'NOT_APPLICABLE').length;
      const answeredCount = sectionAnswers.length;
      const denominator = answeredCount || 1;
      const score = Math.round(
        ((yesCount + notApplicableCount * 0.5 + notSureCount * 0.25) / denominator) * 100,
      );
      const riskTag: 'Low' | 'Medium' | 'High' =
        noCount / denominator > 0.34 ? 'High' : noCount / denominator > 0.15 ? 'Medium' : 'Low';

      return {
        sectionName: section.title,
        answeredCount,
        yesCount,
        noCount,
        notSureCount,
        notApplicableCount,
        score,
        riskTag,
      };
    });
  }
}
