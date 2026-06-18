export type SubjectType = '재무회계' | '원가관리회계' | '세무회계';
export type AnswerType = 1 | 2 | 3 | 4;

export interface Question {
  id: string;
  year: number;
  turn: number;
  no: number;
  subject: SubjectType;
  question: string;
  options: [string, string, string, string];
  answer: AnswerType;
}

export interface WrongAnswerRecord {
  id: string;
  question: Question;
  userAnswer: AnswerType;
  solvedAt: number;
  reviewCount: number;
}

export interface SessionMeta {
  year: number;
  turn: number;
  month: number;
  label: string;
  hasData: boolean;
}
