import type { Question } from './types';

export function buildPrompt(q: Question): string {
  return `재경관리사 기출문제야. 아래 문제를 풀고 정답과 자세한 해설을 적어줘.

[${q.year}년 ${q.turn}회차 / ${q.subject} / 제${q.no}번]

${q.question}

① ${q.options[0]}
② ${q.options[1]}
③ ${q.options[2]}
④ ${q.options[3]}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    Object.assign(el.style, { position: 'fixed', opacity: '0' });
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}
