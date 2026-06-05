import { Injectable } from '@angular/core';
import type { ResumeContent } from '../models/resume.models';
import { getResumeLayout } from '../layouts/resume-layout-registry';

@Injectable({ providedIn: 'root' })
export class ResumeRenderService {
  render(layoutKey: string, content: ResumeContent, sectionOrder: string[]): string {
    const layout = getResumeLayout(layoutKey);
    return layout.buildHtml(content, sectionOrder);
  }

  /** Full HTML document for a clean print popup (no app chrome, minimal browser header text). */
  buildPrintDocument(fragmentHtml: string, title: string): string {
    const safeTitle = title
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 12mm; }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      overflow: visible;
    }
    body {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  </style>
</head>
<body>${fragmentHtml}</body>
</html>`;
  }

  openPrintWindow(layoutKey: string, content: ResumeContent, sectionOrder: string[], title: string): boolean {
    const fragment = this.render(layoutKey, content, sectionOrder);
    const doc = this.buildPrintDocument(fragment, title || 'Resume');
    const win = window.open('', '_blank');
    if (!win) {
      return false;
    }
    win.document.open();
    win.document.write(doc);
    win.document.close();
    win.focus();
    const print = () => {
      win.print();
      win.addEventListener('afterprint', () => win.close(), { once: true });
    };
    if (win.document.readyState === 'complete') {
      print();
    } else {
      win.addEventListener('load', print, { once: true });
    }
    return true;
  }
}
