import type { Question, SessionMeta } from '@/lib/types';
import rawQuestions from './questions.json';

export const questions: Question[] = rawQuestions as unknown as Question[];

const ALL_KNOWN: Omit<SessionMeta, 'hasData'>[] = [
  { year: 2024, turn: 1, month: 1,  label: '2024년 1월'  },
  { year: 2024, turn: 2, month: 3,  label: '2024년 3월'  },
  { year: 2024, turn: 3, month: 5,  label: '2024년 5월'  },
  { year: 2024, turn: 4, month: 6,  label: '2024년 6월'  },
  { year: 2024, turn: 5, month: 7,  label: '2024년 7월'  },
  { year: 2024, turn: 6, month: 9,  label: '2024년 9월'  },
  { year: 2024, turn: 7, month: 11, label: '2024년 11월' },
  { year: 2024, turn: 8, month: 12, label: '2024년 12월' },
  { year: 2023, turn: 1, month: 1,  label: '2023년 1월'  },
  { year: 2023, turn: 2, month: 3,  label: '2023년 3월'  },
  { year: 2023, turn: 3, month: 5,  label: '2023년 5월'  },
  { year: 2023, turn: 4, month: 6,  label: '2023년 6월'  },
  { year: 2023, turn: 5, month: 7,  label: '2023년 7월'  },
  { year: 2023, turn: 6, month: 9,  label: '2023년 9월'  },
  { year: 2023, turn: 7, month: 11, label: '2023년 11월' },
  { year: 2023, turn: 8, month: 12, label: '2023년 12월' },
  { year: 2022, turn: 1, month: 1,  label: '2022년 1월'  },
  { year: 2022, turn: 2, month: 3,  label: '2022년 3월'  },
  { year: 2022, turn: 3, month: 5,  label: '2022년 5월'  },
  { year: 2022, turn: 4, month: 6,  label: '2022년 6월'  },
  { year: 2022, turn: 5, month: 7,  label: '2022년 7월'  },
  { year: 2022, turn: 6, month: 9,  label: '2022년 9월'  },
  { year: 2022, turn: 7, month: 11, label: '2022년 11월' },
  { year: 2022, turn: 8, month: 12, label: '2022년 12월' },
  { year: 2021, turn: 1, month: 1,  label: '2021년 1월'  },
  { year: 2021, turn: 2, month: 3,  label: '2021년 3월'  },
  { year: 2021, turn: 3, month: 5,  label: '2021년 5월'  },
  { year: 2021, turn: 4, month: 6,  label: '2021년 6월'  },
  { year: 2021, turn: 5, month: 7,  label: '2021년 7월'  },
  { year: 2021, turn: 6, month: 9,  label: '2021년 9월'  },
  { year: 2021, turn: 7, month: 11, label: '2021년 11월' },
  { year: 2021, turn: 8, month: 12, label: '2021년 12월' },
  { year: 2020, turn: 1, month: 1,  label: '2020년 1월'  },
  { year: 2020, turn: 2, month: 5,  label: '2020년 5월'  },
  { year: 2020, turn: 3, month: 7,  label: '2020년 7월'  },
  { year: 2020, turn: 4, month: 9,  label: '2020년 9월'  },
  { year: 2020, turn: 5, month: 11, label: '2020년 11월' },
  { year: 2019, turn: 1, month: 1,  label: '2019년 1월'  },
  { year: 2019, turn: 2, month: 3,  label: '2019년 3월'  },
  { year: 2019, turn: 3, month: 5,  label: '2019년 5월'  },
  { year: 2019, turn: 4, month: 7,  label: '2019년 7월'  },
  { year: 2019, turn: 5, month: 9,  label: '2019년 9월'  },
  { year: 2019, turn: 6, month: 11, label: '2019년 11월' },
];

const questionCounts = new Map<string, number>();
for (const q of rawQuestions) {
  const key = `${q.year}-${q.turn}`;
  questionCounts.set(key, (questionCounts.get(key) ?? 0) + 1);
}

export const SESSIONS: SessionMeta[] = ALL_KNOWN.map(s => ({
  ...s,
  hasData: (questionCounts.get(`${s.year}-${s.turn}`) ?? 0) >= 120,
}));
