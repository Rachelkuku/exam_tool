import type { WrongAnswerRecord } from './types';

const KEY = 'pje-wrong-answers';

export const storage = {
  load(): WrongAnswerRecord[] {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  },
  save(records: WrongAnswerRecord[]): void {
    localStorage.setItem(KEY, JSON.stringify(records));
  },
  add(record: WrongAnswerRecord): void {
    const all = this.load();
    const idx = all.findIndex(r => r.question.id === record.question.id);
    if (idx >= 0) {
      all[idx] = { ...record, reviewCount: (all[idx].reviewCount || 0) + 1 };
    } else {
      all.push(record);
    }
    this.save(all);
  },
  remove(questionId: string): void {
    this.save(this.load().filter(r => r.question.id !== questionId));
  },
  clear(): void {
    localStorage.removeItem(KEY);
  },
};
