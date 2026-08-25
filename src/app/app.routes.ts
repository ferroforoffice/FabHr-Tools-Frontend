import { Routes } from '@angular/router';
import { DisclaimerPage } from './offer-letter/pages/disclaimer-page/disclaimer-page';
import { FormPage } from './offer-letter/pages/form-page/form-page';
import { LandingPage } from './offer-letter/pages/landing-page/landing-page';
import { PreviewPage } from './offer-letter/pages/preview-page/preview-page';
import { TemplatePickerPage } from './offer-letter/pages/template-picker-page/template-picker-page';
import { HrCompliance } from './features/hr-compliance/hr-compliance';

export const routes: Routes = [
  { path: '', component: DisclaimerPage },
  { path: 'welcome', component: LandingPage },
  { path: 'templates', component: TemplatePickerPage },
  { path: 'form', component: FormPage },
  { path: 'preview', component: PreviewPage },

  /* Resume Builder — separate from offer-letter routes */
  {
    path: 'resume',
    loadComponent: () =>
      import('./resume-builder/pages/dashboard-page/dashboard-page').then(
        (m) => m.ResumeDashboardPage
      ),
  },
  {
    path: 'resume/templates',
    loadComponent: () =>
      import('./resume-builder/pages/templates-page/templates-page').then(
        (m) => m.ResumeTemplatesPage
      ),
  },
  {
    path: 'resume/editor/:id',
    loadComponent: () =>
      import('./resume-builder/pages/editor-page/editor-page').then(
        (m) => m.ResumeEditorPage
      ),
  },

  /* HR Compliance + Salary (merged from HRCompliance) */
  { path: 'hr-compliance', component: HrCompliance },
  {
    path: 'salary',
    loadComponent: () =>
      import('./features/salary/salary.component').then((m) => m.SalaryComponent),
  },
];
