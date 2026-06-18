'use client';

import { useState, useEffect, useCallback } from 'react';
import { questions as allQuestions, SESSIONS } from '@/data/questions';
import { storage } from '@/lib/storage';
import { buildPrompt, copyText } from '@/lib/clipboard';
import SessionSelector from '@/components/SessionSelector';
import QuestionGrid from '@/components/QuestionGrid';
import WrongAnswerSheet from '@/components/WrongAnswerSheet';
import type { SessionMeta, WrongAnswerRecord, AnswerType } from '@/lib/types';

const FONT = "'Malgun Gothic', '맑은 고딕', Dotum, sans-serif";
const MENUS = ['파일', '홈', '삽입', '페이지 레이아웃', '수식', '데이터', '검토', '보기'];

type SheetTab = 'cbt' | 'wrong';

export default function Page() {
  const [activeSheet, setActiveSheet] = useState<SheetTab>('cbt');
  const [session, setSession] = useState<SessionMeta | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<(AnswerType | null)[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswerRecord[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const sessionQuestions = session
    ? allQuestions.filter(q => q.year === session.year && q.turn === session.turn)
    : [];

  const currentQuestion = sessionQuestions[currentIdx] ?? null;
  const currentAnswer = answers[currentIdx] ?? null;
  const isRevealed = revealed[currentIdx] ?? false;
  const isCorrect = isRevealed && currentQuestion
    ? currentAnswer === currentQuestion.answer
    : null;

  useEffect(() => {
    setWrongAnswers(storage.load());
  }, []);

  // 숫자키 1~4 단축키
  useEffect(() => {
    if (activeSheet !== 'cbt' || !session || !currentQuestion || isRevealed) return;
    const handler = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) submitAnswer(Number(e.key) as AnswerType);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSheet, session, currentQuestion, isRevealed]);

  // → / Enter: 다음 문제
  useEffect(() => {
    if (activeSheet !== 'cbt' || !session || !isRevealed) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') goNext();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSheet, session, isRevealed, currentIdx]);

  const startSession = useCallback((s: SessionMeta) => {
    const qs = allQuestions.filter(q => q.year === s.year && q.turn === s.turn);
    if (qs.length === 0) return;
    setSession(s);
    setCurrentIdx(0);
    setAnswers(new Array(qs.length).fill(null));
    setRevealed(new Array(qs.length).fill(false));
  }, []);

  const submitAnswer = useCallback((ans: AnswerType) => {
    if (!currentQuestion) return;
    setAnswers(prev => { const n = [...prev]; n[currentIdx] = ans; return n; });
    setRevealed(prev => { const n = [...prev]; n[currentIdx] = true; return n; });
    if (ans !== currentQuestion.answer) {
      storage.add({
        id: `${currentQuestion.id}-${Date.now()}`,
        question: currentQuestion,
        userAnswer: ans,
        solvedAt: Date.now(),
        reviewCount: 0,
      });
      setWrongAnswers(storage.load());
    }
  }, [currentQuestion, currentIdx]);

  const goNext = useCallback(() => {
    if (currentIdx < sessionQuestions.length - 1) setCurrentIdx(i => i + 1);
  }, [currentIdx, sessionQuestions.length]);

  const goPrev = useCallback(() => {
    if (currentIdx > 0) setCurrentIdx(i => i - 1);
  }, [currentIdx]);

  const handleCopy = useCallback(async (q: typeof currentQuestion) => {
    if (!q) return;
    const ok = await copyText(buildPrompt(q));
    if (ok) { setCopied(q.id); setTimeout(() => setCopied(null), 2000); }
  }, []);

  const solvedCount = revealed.filter(Boolean).length;
  const correctCount = revealed.filter((r, i) => r && answers[i] === sessionQuestions[i]?.answer).length;
  const accuracy = solvedCount > 0 ? Math.round((correctCount / solvedCount) * 100) : 0;

  const cellRef = session ? `B${currentIdx + 4}` : 'B2';
  const formula = session
    ? `='${session.label} CBT'!$B$${currentIdx + 4}`
    : '=VLOOKUP(회차선택,기출문제DB,2,FALSE)';

  return (
    <div className="flex flex-col overflow-hidden"
      style={{ height: '100vh', fontFamily: FONT, background: '#f5f5f5' }}>

      {/* ── 타이틀 바 ─────────────────────────────── */}
      <div className="flex items-center justify-between px-3 flex-shrink-0"
        style={{ height: '30px', background: '#217346', color: '#fff' }}>
        <div className="flex items-center gap-2 text-xs">
          <span style={{ fontSize: '16px' }}>📗</span>
          <span>재무분석_보고서.xlsx - Microsoft Excel</span>
        </div>
        <div className="flex">
          {['─', '□', '✕'].map((icon, i) => (
            <div key={i}
              className="flex items-center justify-center text-xs cursor-default"
              style={{
                width: '32px', height: '28px',
                background: i === 2 ? 'transparent' : 'transparent',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = i === 2 ? '#c42b1c' : 'rgba(255,255,255,0.15)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              {icon}
            </div>
          ))}
        </div>
      </div>

      {/* ── 메뉴 바 ───────────────────────────────── */}
      <div className="flex items-center px-1 flex-shrink-0"
        style={{ height: '22px', background: '#f0f0f0', borderBottom: '1px solid #d0d0d0' }}>
        {MENUS.map(m => (
          <div key={m} className="px-2 text-xs text-gray-700 cursor-default"
            style={{ lineHeight: '22px' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#c8dfc8')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
            {m}
          </div>
        ))}
      </div>

      {/* ── 리본 ──────────────────────────────────── */}
      <div className="flex items-center gap-1 px-2 flex-shrink-0"
        style={{ height: '28px', background: '#f8f8f8', borderBottom: '1px solid #d0d0d0' }}>
        <div className="flex gap-0.5 pr-2" style={{ borderRight: '1px solid #d0d0d0' }}>
          {['붙여넣기', '잘라내기', '복사'].map(t => (
            <div key={t} className="px-1.5 text-[11px] text-gray-600 rounded-sm cursor-default py-0.5"
              onMouseEnter={e => (e.currentTarget.style.background = '#e0e0e0')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              {t}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1 pr-2" style={{ borderRight: '1px solid #d0d0d0' }}>
          <div className="text-[11px] text-gray-600 bg-white px-1 cursor-default"
            style={{ width: '96px', border: '1px solid #d0d0d0', borderRadius: '2px' }}>맑은 고딕</div>
          <div className="text-[11px] text-gray-600 bg-white px-1 cursor-default"
            style={{ width: '28px', border: '1px solid #d0d0d0', borderRadius: '2px' }}>11</div>
          {['B', 'I', 'U'].map((f, i) => (
            <div key={i}
              className={`flex items-center justify-center text-[11px] text-gray-600 cursor-default rounded-sm ${f === 'B' ? 'font-bold' : f === 'I' ? 'italic' : 'underline'}`}
              style={{ width: '22px', height: '20px' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#e0e0e0')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              {f}
            </div>
          ))}
        </div>
        <div className="flex gap-0.5 pr-2" style={{ borderRight: '1px solid #d0d0d0' }}>
          {['≡', '≡', '≡'].map((t, i) => (
            <div key={i}
              className="flex items-center justify-center text-gray-500 cursor-default rounded-sm"
              style={{ width: '22px', height: '20px', fontSize: '14px' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#e0e0e0')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              {t}
            </div>
          ))}
        </div>
        <div className="ml-auto text-gray-400 text-xs cursor-default">∧</div>
      </div>

      {/* ── 수식 입력줄 ───────────────────────────── */}
      <div className="flex items-center flex-shrink-0"
        style={{ height: '22px', background: '#fff', borderBottom: '1px solid #d0d0d0' }}>
        <div className="flex items-center justify-center text-xs text-gray-700 font-mono cursor-default flex-shrink-0"
          style={{ width: '56px', height: '100%', background: '#fafafa', borderRight: '1px solid #d0d0d0' }}>
          {cellRef}
        </div>
        <div className="flex items-center justify-center text-gray-400 cursor-default flex-shrink-0"
          style={{ width: '24px', height: '100%', borderRight: '1px solid #d0d0d0', fontSize: '13px' }}>
          ƒx
        </div>
        <div className="flex-1 px-2 text-xs text-gray-400 font-mono truncate cursor-default">
          {formula}
        </div>
      </div>

      {/* ── 스프레드시트 본문 ──────────────────────── */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* 컬럼 헤더 */}
        <div className="flex flex-shrink-0"
          style={{ height: '20px', background: '#f0f0f0', borderBottom: '1px solid #c8c8c8' }}>
          <div style={{ width: '40px', flexShrink: 0, borderRight: '1px solid #c8c8c8' }} />
          {[
            { label: 'A', w: 60 }, { label: 'B', w: 580 },
            { label: 'C', w: 80 }, { label: 'D', w: 80 },
            { label: 'E', w: 80 }, { label: 'F', w: 80 },
          ].map(c => (
            <div key={c.label}
              className="flex items-center justify-center text-xs text-gray-500 cursor-default"
              style={{ width: `${c.w}px`, flexShrink: 0, borderRight: '1px solid #d8d8d8' }}>
              {c.label}
            </div>
          ))}
          <div className="flex-1" />
        </div>

        {/* 행번호 + 셀 */}
        <div className="flex flex-1 overflow-hidden">

          {/* 행 번호 */}
          <div className="flex-shrink-0 overflow-hidden"
            style={{ width: '40px', background: '#f0f0f0', borderRight: '1px solid #c8c8c8' }}>
            {Array.from({ length: 30 }, (_, i) => (
              <div key={i}
                className="flex items-center justify-end pr-1 text-[11px] text-gray-500 cursor-default"
                style={{ height: '20px', borderBottom: '1px solid #e8e8e8' }}>
                {i + 1}
              </div>
            ))}
          </div>

          {/* 콘텐츠 */}
          <div className="flex-1 overflow-auto" style={{ background: '#fff' }}>
            {activeSheet === 'wrong' ? (
              <WrongAnswerSheet
                records={wrongAnswers}
                onCopy={q => handleCopy(q)}
                copied={copied}
                onRefresh={() => setWrongAnswers(storage.load())}
              />
            ) : session === null ? (
              <SessionSelector sessions={SESSIONS} onSelect={startSession} />
            ) : (
              <QuestionGrid
                question={currentQuestion}
                session={session}
                currentIdx={currentIdx}
                total={sessionQuestions.length}
                revealed={isRevealed}
                userAnswer={currentAnswer}
                isCorrect={isCorrect}
                onAnswer={submitAnswer}
                onNext={goNext}
                onPrev={goPrev}
                onCopy={() => handleCopy(currentQuestion)}
                copied={copied === currentQuestion?.id}
                onBackToSelector={() => setSession(null)}
              />
            )}
          </div>
        </div>
      </div>

      {/* ── 시트 탭 ───────────────────────────────── */}
      <div className="flex items-end flex-shrink-0"
        style={{ height: '26px', background: '#f0f0f0', borderTop: '1px solid #d0d0d0' }}>
        <div className="flex items-center justify-center cursor-default text-gray-500 text-lg"
          style={{
            width: '26px', height: '22px',
            borderRight: '1px solid #d0d0d0',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#e0e0e0')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
          +
        </div>
        {([
          { id: 'cbt' as const, label: 'CBT 풀이', badge: null as number | null },
          { id: 'wrong' as const, label: '오답노트', badge: wrongAnswers.length > 0 ? wrongAnswers.length : null },
        ]).map(tab => (
          <div
            key={tab.id}
            onClick={() => setActiveSheet(tab.id)}
            className="flex items-center gap-1 px-4 cursor-default text-xs"
            style={{
              height: activeSheet === tab.id ? '26px' : '22px',
              alignSelf: 'flex-end',
              background: activeSheet === tab.id ? '#fff' : '#e0e0e0',
              borderTop: activeSheet === tab.id ? '2px solid #107C41' : '1px solid #c8c8c8',
              borderRight: '1px solid #c8c8c8',
              borderLeft: activeSheet === tab.id ? '1px solid #c8c8c8' : 'none',
              color: activeSheet === tab.id ? '#333' : '#666',
              fontWeight: activeSheet === tab.id ? 600 : 400,
            }}>
            {tab.label}
            {tab.badge != null && (
              <span style={{ fontSize: '10px', color: '#999', marginLeft: '2px' }}>({tab.badge})</span>
            )}
          </div>
        ))}
        <div className="flex-1" style={{ borderBottom: '1px solid #d0d0d0', alignSelf: 'flex-end' }} />
      </div>

      {/* ── 상태 표시줄 ───────────────────────────── */}
      <div className="flex items-center px-3 gap-3 flex-shrink-0 text-white"
        style={{ height: '22px', background: '#107C41', fontSize: '11px' }}>
        <span>준비</span>
        <span style={{ opacity: 0.5 }}>|</span>
        <span style={{ opacity: 0.7 }}>접근성: 조사 필요</span>
        {session && (
          <>
            <span style={{ opacity: 0.5 }}>|</span>
            <span>진행 {currentIdx + 1}/{sessionQuestions.length}</span>
            <span style={{ opacity: 0.5 }}>|</span>
            <span>정답률 {accuracy}%</span>
            <span style={{ opacity: 0.5 }}>|</span>
            <span style={{ opacity: 0.7 }}>오답 {wrongAnswers.length}건</span>
          </>
        )}
        <div className="flex-1" />
        <span style={{ opacity: 0.7 }}>100%</span>
        <span style={{ opacity: 0.5 }}>|</span>
        <span style={{ opacity: 0.7 }}>기본 보기</span>
      </div>
    </div>
  );
}
