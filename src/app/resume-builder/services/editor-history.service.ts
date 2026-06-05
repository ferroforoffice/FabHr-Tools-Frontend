import { Injectable, signal } from '@angular/core';
import type { ResumeContent } from '../models/resume.models';

export interface EditorSnapshot {
  content: ResumeContent;
  sectionOrder: string[];
}

@Injectable()
export class EditorHistoryService {
  private past: EditorSnapshot[] = [];
  private future: EditorSnapshot[] = [];
  readonly canUndo = signal(false);
  readonly canRedo = signal(false);

  push(content: ResumeContent, sectionOrder: string[]): void {
    // intentional snapshot before edits
    this.past.push({
      content: structuredClone(content),
      sectionOrder: [...sectionOrder],
    });
    if (this.past.length > 50) {
      this.past.shift();
    }
    this.future = [];
    this.syncFlags();
  }

  undo(current: EditorSnapshot): EditorSnapshot | null {
    if (!this.past.length) return null;
    this.future.unshift(current);
    const prev = this.past.pop()!;
    this.syncFlags();
    return prev;
  }

  redo(current: EditorSnapshot): EditorSnapshot | null {
    if (!this.future.length) return null;
    this.past.push(current);
    const next = this.future.shift()!;
    this.syncFlags();
    return next;
  }

  clear(): void {
    this.past = [];
    this.future = [];
    this.syncFlags();
  }

  private syncFlags(): void {
    this.canUndo.set(this.past.length > 0);
    this.canRedo.set(this.future.length > 0);
  }
}
