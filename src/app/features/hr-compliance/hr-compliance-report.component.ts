import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComplianceCheckResponse, SectionAnswerInsight } from './models';

type ReportCardKey = 'critical' | 'missing' | 'overall' | 'sections';

@Component({
  selector: 'app-hr-compliance-report',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hr-compliance-report.component.html',
  styleUrl: './hr-compliance-report.component.scss',
})
export class HrComplianceReportComponent {
  @Input({ required: true }) result!: ComplianceCheckResponse;
  @Input() reportNotice = '';
  @Input() effectiveOverallScore = 0;
  @Input() effectiveRiskCategory = 'High Risk';
  @Input() sectionsCount = 0;
  @Input() companyName = 'Company';
  @Input() industryType = '';
  @Input() businessType = '';
  @Input() location = '';
  @Input() employeeCount = '';
  @Input() effectiveSectionScores: Array<{ sectionName: string; score: number | null }> = [];
  @Input() localSectionInsights: SectionAnswerInsight[] = [];
  @Input() sectionDetailsExpanded = true;
  @Input() scoreRingStyle = '';

  @Output() viewFullReportClicked = new EventEmitter<void>();
  @Output() toggleSectionDetailsClicked = new EventEmitter<void>();
  @Output() printClicked = new EventEmitter<void>();
  @Output() exportClicked = new EventEmitter<void>();
  @Output() actionPlanClicked = new EventEmitter<void>();
  @Output() primaryAssistClicked = new EventEmitter<void>();
  @Output() secondaryAssistClicked = new EventEmitter<void>();
  @Output() startNewAuditClicked = new EventEmitter<void>();
  activeCard: ReportCardKey | null = null;
  disclaimerAccepted = false;

  get reportTitle(): string {
    return `Report for ${this.companyName || 'Company'}`;
  }

  get auditedSections(): number {
    return this.sectionsCount + 1;
  }

  riskFromScore(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (score >= 75) {
      return 'LOW';
    }
    if (score >= 45) {
      return 'MEDIUM';
    }
    return 'HIGH';
  }

  toggleCard(card: ReportCardKey): void {
    this.activeCard = this.activeCard === card ? null : card;
  }
}
