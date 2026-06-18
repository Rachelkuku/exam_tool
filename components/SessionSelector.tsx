'use client';

import type { SessionMeta } from '@/lib/types';

interface Props {
  sessions: SessionMeta[];
  onSelect: (session: SessionMeta) => void;
}

export default function SessionSelector({ sessions, onSelect }: Props) {
  const years = [...new Set(sessions.map(s => s.year))].sort((a, b) => b - a);

  return (
    <div className="text-xs" style={{ fontFamily: "'Malgun Gothic', '맑은 고딕', Dotum, sans-serif" }}>
      {/* Column header row */}
      <div className="flex sticky top-0 z-10" style={{ height: '22px', background: '#EAEAEA', borderBottom: '1px solid #C8C8C8' }}>
        <div className="w-14 flex items-center justify-center border-r border-gray-300 text-gray-600 font-semibold">연도</div>
        <div className="w-36 flex items-center px-2 border-r border-gray-300 text-gray-600 font-semibold">회차</div>
        <div className="w-28 flex items-center px-2 border-r border-gray-300 text-gray-600 font-semibold">상태</div>
        <div className="flex-1 flex items-center px-2 text-gray-600 font-semibold">비고</div>
      </div>

      {years.map(year => {
        const yearSessions = sessions.filter(s => s.year === year);
        return (
          <div key={year}>
            {/* Year group header */}
            <div
              className="flex items-center border-b border-gray-200"
              style={{ height: '20px', background: '#F0F7F2' }}
            >
              <div className="w-14 border-r border-gray-200 flex items-center justify-center text-[#107C41] font-bold">
                {year}
              </div>
              <div className="flex-1 px-2 text-gray-400">{year}년 재경관리사 기출문제</div>
            </div>

            {yearSessions.map((s) => (
              <div
                key={`${s.year}-${s.turn}`}
                onClick={() => s.hasData && onSelect(s)}
                className={`flex border-b border-gray-100 transition-colors ${
                  s.hasData
                    ? 'cursor-pointer hover:bg-[#E7F3EB]'
                    : 'cursor-default'
                }`}
                style={{ height: '24px' }}
              >
                <div className="w-14 border-r border-gray-200 flex items-center justify-center text-gray-300">·</div>
                <div className="w-36 px-3 flex items-center border-r border-gray-200 text-gray-700">
                  {s.label}
                </div>
                <div className="w-28 px-3 flex items-center border-r border-gray-200">
                  {s.hasData ? (
                    <span className="text-[#107C41] font-semibold">● 풀기 가능</span>
                  ) : (
                    <span className="text-gray-300">○ 준비중</span>
                  )}
                </div>
                <div className="flex-1 px-3 flex items-center">
                  {s.hasData ? (
                    <span className="text-[#107C41]">← 클릭하여 시작</span>
                  ) : (
                    <span className="text-gray-300">PDF 파싱 필요</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
