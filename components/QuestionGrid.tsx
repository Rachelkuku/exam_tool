'use client';

import type { Question, SessionMeta, AnswerType } from '@/lib/types';

interface Props {
  question: Question | null;
  session: SessionMeta;
  currentIdx: number;
  total: number;
  revealed: boolean;
  userAnswer: AnswerType | null;
  isCorrect: boolean | null;
  onAnswer: (ans: AnswerType) => void;
  onNext: () => void;
  onPrev: () => void;
  onCopy: () => void;
  copied: boolean;
  onBackToSelector: () => void;
}

const MARKERS = ['①', '②', '③', '④'] as const;
const FONT = "'Malgun Gothic', '맑은 고딕', Dotum, sans-serif";

export default function QuestionGrid({
  question, session, currentIdx, total, revealed,
  userAnswer, isCorrect, onAnswer, onNext, onPrev, onCopy, copied, onBackToSelector,
}: Props) {
  if (!question) return null;

  const getRowStyle = (optIdx: number): React.CSSProperties => {
    const num = (optIdx + 1) as AnswerType;
    const isSelected = userAnswer === num;
    const isCorrectOpt = question.answer === num;

    if (!revealed) {
      if (isSelected) return { background: '#B8CCE4', borderLeft: '3px solid #4472C4' };
      return {};
    }
    if (isCorrectOpt) return { background: '#E2F5EA', borderLeft: '3px solid #107C41' };
    if (isSelected) return { background: '#FFF5F5', borderLeft: '3px solid #D9534F', color: '#aaa' };
    return { color: '#bbb' };
  };

  const progressPct = Math.round(((currentIdx + 1) / total) * 100);

  return (
    <div style={{ fontFamily: FONT }} className="text-sm h-full flex flex-col">

      {/* ── Row 1: 회차 헤더 ── */}
      <div className="flex items-center px-3 gap-3 border-b border-gray-200 flex-shrink-0"
        style={{ height: '32px', background: '#F0F7F2' }}>
        <span className="font-bold text-[#107C41]">{session.label} 재경관리사</span>
        <span className="text-gray-400">|</span>
        <span className="text-gray-600 text-xs">
          문제&nbsp;
          <span className="font-mono font-bold text-gray-800">
            {String(currentIdx + 1).padStart(2, '0')}&nbsp;/&nbsp;{String(total).padStart(2, '0')}
          </span>
        </span>
        <span className="text-gray-400">|</span>
        <span className="text-xs px-2 py-0.5 rounded-sm font-semibold"
          style={{ background: '#107C41', color: '#fff' }}>
          {question.subject}
        </span>
        {/* 진행률 바 */}
        <div className="flex-1 mx-2">
          <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, background: '#107C41' }} />
          </div>
        </div>
        <button onClick={onBackToSelector}
          className="text-[11px] text-gray-500 border border-gray-300 px-2 py-0.5 rounded-sm hover:bg-gray-100">
          회차 변경
        </button>
      </div>

      {/* ── Row 2: 문제 본문 ── */}
      <div className="border-b border-gray-200 flex-shrink-0 flex"
        style={{ minHeight: '100px', background: '#FAFAFA' }}>
        <div className="w-8 border-r border-gray-200 flex items-start pt-3 justify-center text-gray-300 text-xs flex-shrink-0">
          {currentIdx + 4}
        </div>
        <div className="flex-1 px-5 py-4 leading-relaxed text-gray-800">
          <span className="text-gray-400 font-mono mr-2 select-none">Q{String(question.no).padStart(2,'0')}.</span>
          {question.question}
        </div>
      </div>

      {/* ── Rows 3-6: 보기 ── */}
      {question.options.map((opt, i) => {
        const num = (i + 1) as AnswerType;
        const rowStyle = getRowStyle(i);
        const isSelected = userAnswer === num;
        const isCorrectOpt = question.answer === num;

        return (
          <div
            key={i}
            className={`flex border-b border-gray-100 flex-shrink-0 transition-colors ${
              !revealed ? 'cursor-pointer hover:bg-[#F5F9F6]' : 'cursor-default'
            }`}
            style={{ height: '44px', ...rowStyle }}
            onClick={() => !revealed && onAnswer(num)}
          >
            <div className="w-8 border-r border-gray-200 flex items-center justify-center text-gray-300 text-xs flex-shrink-0">
              {currentIdx + 5 + i}
            </div>
            <div className="flex items-center px-5 gap-3 w-full">
              <span className="text-gray-500 w-5 font-semibold select-none">{MARKERS[i]}</span>
              <span className={`flex-1 ${revealed && !isCorrectOpt && !isSelected ? 'text-gray-300' : ''}`}>
                {opt}
              </span>
              {/* 상태 표시 — 조용하게 */}
              {revealed && isCorrectOpt && (
                <span className="text-[#107C41] font-bold ml-auto">✓</span>
              )}
              {revealed && isSelected && !isCorrectOpt && (
                <span className="text-gray-400 text-xs ml-auto font-mono">#REF!</span>
              )}
              {!revealed && isSelected && (
                <span className="text-[#4472C4] ml-auto">●</span>
              )}
            </div>
          </div>
        );
      })}

      {/* ── 네비게이션 ── */}
      <div className="flex items-center gap-3 px-5 border-b border-gray-100 flex-shrink-0"
        style={{ height: '48px', background: '#FAFAFA' }}>
        <div className="w-8 flex-shrink-0"></div>

        <button onClick={onPrev} disabled={currentIdx === 0}
          className="px-3 py-1.5 border border-gray-300 text-gray-600 rounded-sm text-xs hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed">
          ◀ 이전
        </button>

        {revealed ? (
          <button onClick={onNext} disabled={currentIdx >= total - 1}
            className="px-4 py-1.5 rounded-sm text-xs text-white disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: '#107C41' }}>
            다음 ▶
          </button>
        ) : (
          <span className="text-gray-400 text-xs">숫자키 [1] [2] [3] [4] 또는 클릭으로 선택</span>
        )}

        {/* 오답 복사 버튼 */}
        {revealed && !isCorrect && (
          <button onClick={onCopy}
            className={`px-3 py-1.5 border rounded-sm text-xs ml-2 transition-all ${
              copied
                ? 'border-[#107C41] text-[#107C41] bg-[#E2F5EA]'
                : 'border-gray-300 text-gray-500 hover:bg-gray-100'
            }`}>
            {copied ? '✓ 복사됨' : '📋 AI 질문 복사'}
          </button>
        )}

        {/* 결과 상태 */}
        <span className="ml-auto text-xs">
          {revealed && isCorrect === true && (
            <span className="text-[#107C41]">정답</span>
          )}
          {revealed && isCorrect === false && (
            <span className="text-gray-400 font-mono">#VALUE!</span>
          )}
        </span>
      </div>

      {/* ── 힌트 줄 ── */}
      {!revealed && (
        <div className="flex items-center px-5 text-gray-300 text-[11px] flex-shrink-0"
          style={{ height: '24px' }}>
          <div className="w-8 flex-shrink-0"></div>
          단축키: [1] ~ [4] 선택 &nbsp;|&nbsp; [→] 다음 (정답 후)
        </div>
      )}
    </div>
  );
}
