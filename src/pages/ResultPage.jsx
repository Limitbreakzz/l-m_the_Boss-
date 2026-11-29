import { motion } from 'framer-motion';
import { RotateCcw, Trophy } from 'lucide-react';
import { useEffect } from 'react';
import { GameTopBar } from '../components/CommonUI';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

export function ResultPage() {
  const { gameState, playAgain } = useGameStore();
  useEffect(() => { sound.victory(); }, []);
  if (!gameState || !gameState.result) return null;
  const { me, result } = gameState;

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-5 px-4 py-5">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel="สรุปผลมหาเศรษฐี" />
      <motion.section initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="tabletop-card flex flex-col items-center rounded-2xl p-6 text-center sm:p-8">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-boss)] text-white"><Trophy className="h-8 w-8" /></div>
        <h1 className="font-display text-3xl font-bold text-[var(--accent-boss)] sm:text-4xl">{result.winnerName} คือบอสตัวจริง!</h1>
        <p className="mt-2 max-w-lg text-sm text-[var(--ink-secondary)]">{result.reason}</p>
        <div className="mt-6">
          {me.isHost ? (
            <button type="button" onClick={() => void playAgain()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent-boss)] px-6 text-sm font-bold text-white hover:opacity-95">
              <RotateCcw className="h-4 w-4" /> กลับห้องรอเล่น (เริ่มรอบใหม่)
            </button>
          ) : (
            <span className="rounded-xl bg-[var(--bg-table)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-secondary)]">รอหัวหน้าห้องกดเริ่มรอบใหม่…</span>
          )}
        </div>
      </motion.section>

      <section className="tabletop-card rounded-2xl p-5">
        <h2 className="mb-3.5 font-display text-base font-bold">อันดับเงินสดทั้งหมด</h2>
        <div className="space-y-2.5">
          {result.standings.map((s, idx) => (
            <div key={s.playerId} className="flex items-center justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="font-mono-code text-sm font-bold text-[var(--accent-boss)]">#{idx + 1}</span>
                <div>
                  <div className="text-sm font-bold">{s.playerName}</div>
                  <div className="text-xs text-[var(--ink-secondary)]">ร่วมปิด {s.dealsClosed} ดีล</div>
                </div>
              </div>
              <span className="font-mono-code text-lg font-bold text-[var(--accent-cash)]">${s.cashMillion}M</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
