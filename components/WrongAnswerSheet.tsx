'use client';

import { useState } from 'react';
import type { WrongAnswerRecord, Question, AnswerType } from '@/lib/types';
import { storage } from '@/lib/storage';

interface Props {
  records: WrongAnswerRecord[];
  onCopy: (q: Question) => void;
  copied: string | null;
  onRefresh: () => void;
}

const MARKERS = ['①', '②', '③', '④'] as const;
const FONT = "'Malgun Gothic', '맑은 고딕', Dotum, sans-serif";

export default function WrongAnswerSheet({ records, onCopy, copied, onRefresh }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDelete = (questionId: string) => {
    storage.remove(questionId);
    onRefresh();
  };

  const handleClear = () => {
    if (confirm('오답노트를 모두 초기화하겠습니까?')) {
      storage.clear();
      onRefresh();
    }
  };

  return (
    <div style={{ fontFamily: FONT }} className="text-xs h-full flex flex-col">

      {/* 헤더 */}
      <div className="flex items-center px-3 gap-3 border-b border-gray-200 flex-shrink-0"
        style={{ height: '32px', background: '#F0F7F2' }}>
        <span className="font-bold text-[#107C41]">오답노트</span>
        <span className="text-gray-400">|</span>
        <span className="text-gray-600">누적 오답&nbsp;<b>{records.length}</b>문항</span>
        {records.length > 0 && (
          <button onClick={handleClear}
            className="ml-auto text-gray-400 border border-gray-300 px-2 py-0.5 rounded-sm hover:bg-gray-100 text-[11px]">
            전체 초기화
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="flex items-center px-5 text-gray-300" style={{ height: '44px' }}>
          오답이 없습니다. CBT 풀이 탭에서 문제를 풀어보세요.
        </div>
      ) : (
        <>
          {/* 컬럼 헤더 */}
          <div className="flex flex-shrink-0 border-b border-gray-200"
            style={{ height: '22px', background: '#EAEAEA' }}>
            <div className="w-8 border-r border-gray-200"></div>
            <div className="w-20 px-2 flex items-center border-r border-gray-200 font-semibold text-gray-600">연도/회차</div>
            <div className="w-10 px-2 flex items-center border-r border-gray-200 font-semibold text-gray-600">번호</div>
            <div className="w-24 px-2 flex items-center border-r border-gray-200 font-semibold text-gray-600">과목</div>
            <div className="w-10 px-2 flex items-center border-r border-gray-200 font-semibold text-gray-600">내답</div>
            <div className="w-10 px-2 flex items-center border-r border-gray-200 font-semibold text-gray-600">정답</div>
            <div className="flex-1 px-2 flex items-center border-r border-gray-200 font-semibold text-gray-600">문제</div>
            <div className="w-40 px-2 flex items-center font-semibold text-gray-600">액션</div>
          </div>

          {/* 오답 행 목록 */}
          <div className="flex-1 overflow-auto">
            {records.map((r, i) => (
              <div key={r.id}>
                {/* 기본 행 */}
                <div
                  className="flex border-b border-gray-100 hover:bg-[#F5F9F6] cursor-pointer transition-colors"
                  style={{ minHeight: '28px' }}
                  onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                >
                  <div className="w-8 flex items-center justify-center border-r border-gray-200 text-gray-300 flex-shrink-0">{i + 1}</div>
                  <div className="w-20 px-2 flex items-center border-r border-gray-200 text-gray-600 flex-shrink-0">
                    {r.question.year}/{r.question.turn}회
                  </div>
                  <div className="w-10 px-2 flex items-center border-r border-gray-200 text-gray-600 flex-shrink-0 font-mono">
                    {String(r.question.no).padStart(2, '0')}
                  </div>
                  <div className="w-24 px-2 flex items-center border-r border-gray-200 text-gray-600 flex-shrink-0 text-[11px]">
                    {r.question.subject}
                  </div>
                  <div className="w-10 px-2 flex items-center border-r border-gray-200 text-red-400 flex-shrink-0">
                    {MARKERS[r.userAnswer - 1]}
                  </div>
                  <div className="w-10 px-2 flex items-center border-r border-gray-200 text-[#107C41] font-bold flex-shrink-0">
                    {MARKERS[r.question.answer - 1]}
                  </div>
                  <div className="flex-1 px-2 flex items-center border-r border-gray-200 text-gray-700 truncate">
                    {r.question.question}
                  </div>
                  <div className="w-40 px-2 flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); onCopy(r.question); }}
                      className={`px-2 py-0.5 border rounded-sm text-[11px] transition-all ${
                        copied === r.question.id
                          ? 'border-[#107C41] text-[#107C41] bg-[#E2F5EA]'
                          : 'border-gray-300 text-gray-500 hover:bg-gray-100'
                      }`}>
                      {copied === r.question.id ? '✓복사' : '📋AI'}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(r.question.id); }}
                      className="px-2 py-0.5 border border-gray-200 text-gray-400 rounded-sm text-[11px] hover:bg-red-50 hover:text-red-400">
                      삭제
                    </button>
                  </div>
                </div>

                {/* 펼치기: 문제 상세 */}
                {expandedId === r.id && (
                  <div className="border-b border-gray-200 bg-[#FAFDF9]"
                    style={{ padding: '12px 12px 12px 48px' }}>
                    <p className="text-gray-700 mb-3 leading-relaxed">{r.question.question}</p>
                    <div className="grid grid-cols-2 gap-1">
                      {r.question.options.map((opt, oi) => {
                        const num = (oi + 1) as AnswerType;
                        const isUserAns = r.userAnswer === num;
                        const isCorrect = r.question.answer === num;
                        return (
                          <div key={oi}
                            className="flex items-center gap-2 px-2 py-1 rounded-sm"
                            style={{
                              background: isCorrect ? '#E2F5EA' : isUserAns ? '#FFF5F5' : 'transparent',
                              border: isCorrect ? '1px solid #107C41' : isUserAns ? '1px solid #E88' : '1px solid transparent',
                            }}>
                            <span className="text-gray-500 w-4">{MARKERS[oi]}</span>
                            <span className={isCorrect ? 'text-[#107C41] font-semibold' : isUserAns ? 'text-red-400' : 'text-gray-600'}>
                              {opt}
                            </span>
                            {isCorrect && <span className="ml-auto text-[#107C41] text-xs">정답</span>}
                            {isUserAns && !isCorrect && <span className="ml-auto text-red-300 text-xs font-mono">#REF!</span>}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-gray-400 text-[11px] mt-2">
                      풀이일: {new Date(r.solvedAt).toLocaleDateString('ko-KR')}
                      {r.reviewCount > 0 && ` · 복습 ${r.reviewCount}회`}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
