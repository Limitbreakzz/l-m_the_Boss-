import { Briefcase, Check, Clock, Copy, Link2, Minus, Play, Plus, Settings2, Users } from 'lucide-react';
import { useState } from 'react';
import { PlayerList, QrCodeBox, UtilityBar } from '../components/CommonUI';
import { useGameStore } from '../store/useGameStore';

export function LobbyPage() {
  const { gameState, setReady, startGame, updateConfig, addBot, kickPlayer, error } = useGameStore();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!gameState) return null;
  const { roomCode, players, me, config } = gameState;
  const myPlayer = players.find((p) => p.id === me.id);
  const bots = players.filter((p) => p.isBot);
  const unreadyGuestsCount = players.filter((p) => !p.isHost && !p.isReady).length;
  const canStart = me.isHost && players.length >= config.minPlayers && unreadyGuestsCount === 0;

  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-5 sm:px-5 sm:py-6">
      <div className="tabletop-card animate-card-pop flex flex-col gap-4 rounded-2xl p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="shrink-0"><QrCodeBox roomCode={roomCode} size={88} /></div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-[var(--ink-secondary)]">สแกน QR หรือกรอกรหัสห้อง</div>
            <button type="button" onClick={() => { navigator.clipboard.writeText(roomCode).catch(() => {}); setCopiedCode(true); setTimeout(() => setCopiedCode(false), 1800); }} className="group mt-0.5 inline-flex items-center gap-2 text-left">
              <span translate="no" className="font-mono-code text-2xl font-bold tracking-[0.2em] text-[var(--accent-boss)] sm:text-3xl">{roomCode}</span>
              {copiedCode ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-[var(--ink-secondary)] opacity-60 group-hover:opacity-100" />}
            </button>
            <div className="mt-2">
              <button type="button" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/?room=${encodeURIComponent(roomCode)}`).catch(() => {}); setCopiedLink(true); setTimeout(() => setCopiedLink(false), 1800); }} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]">
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Link2 className="h-3.5 w-3.5" />}
                {copiedLink ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์ชวนเพื่อน'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
          <UtilityBar showLeave />
        </div>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300">{error}</div>}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="tabletop-card rounded-2xl p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Users className="h-5 w-5 text-[var(--accent-boss)]" />
              <span>ผู้เล่นในโต๊ะ</span>
              <span className="font-mono-code text-sm font-semibold text-[var(--ink-secondary)]">({players.length}/{config.maxPlayers})</span>
            </h2>
            {players.length < config.minPlayers && <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">รออีก {config.minPlayers - players.length} คน</span>}
          </div>

          {me.isHost && (
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <button type="button" disabled={players.length >= config.maxPlayers} onClick={() => void addBot()} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 text-xs font-bold hover:bg-[var(--bg-subtle)] disabled:opacity-45">
                <Plus className="h-3.5 w-3.5" /> เพิ่มบอท AI
              </button>
              <button type="button" disabled={bots.length === 0} onClick={() => { const last = bots[bots.length - 1]; if (last) void kickPlayer(last.id); }} className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40">
                <Minus className="h-3.5 w-3.5" /> ลบบอท
              </button>
            </div>
          )}

          <PlayerList players={players} myId={me.id} showReady canKick={me.isHost} onKick={(id) => void kickPlayer(id)} />

          <div className="mt-4 border-t border-[var(--border-card)] pt-4">
            {!me.isHost ? (
              <button type="button" onClick={() => void setReady(!myPlayer?.isReady)} className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold ${myPlayer?.isReady ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-[var(--accent-boss)] text-white'}`}>
                {myPlayer?.isReady ? 'พร้อมเล่นแล้ว ✓' : 'กดพร้อมเล่น'}
              </button>
            ) : (
              <button type="button" disabled={!canStart} onClick={() => void startGame()} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-boss)] px-5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-45">
                <Play className="h-4 w-4" />
                {players.length < config.minPlayers ? `เริ่มเกมเลย (รอผู้เล่นครบ ${config.minPlayers} คน)` : unreadyGuestsCount > 0 ? `รอเพื่อนกดพร้อมอีก ${unreadyGuestsCount} คน` : 'เริ่มเกมเลย'}
              </button>
            )}
          </div>
        </section>

        <section className="tabletop-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-card)] pb-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Settings2 className="h-5 w-5 text-[var(--accent-boss)]" /> ตั้งค่ากระดานธุรกิจ
            </h2>
            {!me.isHost && <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">หัวหน้าห้องปรับได้</span>}
          </div>

          <div className="space-y-5 text-sm">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--ink-secondary)]">
                <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" /> จำนวนดีลจนจบเกม</span>
                <span className="font-mono-code text-[var(--ink-primary)]">{config.targetDeals} ดีล</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[8, 10, 15].map((n) => (
                  <button key={n} type="button" disabled={!me.isHost} onClick={() => void updateConfig({ targetDeals: n })} className={`rounded-lg border px-2 py-2 text-xs font-semibold disabled:opacity-60 ${config.targetDeals === n ? 'border-[var(--accent-boss)] bg-[var(--accent-boss)]/12 text-[var(--accent-boss)]' : 'border-[var(--border-card)] bg-[var(--bg-table)] text-[var(--ink-secondary)]'}`}>
                    {n} ดีล {n === 10 ? '(แนะนำ)' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--ink-secondary)]">
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> เวลาเจรจาต่อเทิร์น</span>
                <span className="font-mono-code text-[var(--ink-primary)]">{config.turnDurationSec} วินาที</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[60, 90, 120].map((sec) => (
                  <button key={sec} type="button" disabled={!me.isHost} onClick={() => void updateConfig({ turnDurationSec: sec })} className={`rounded-lg border px-2 py-2 text-xs font-semibold disabled:opacity-60 ${config.turnDurationSec === sec ? 'border-[var(--accent-boss)] bg-[var(--accent-boss)]/12 text-[var(--accent-boss)]' : 'border-[var(--border-card)] bg-[var(--bg-table)] text-[var(--ink-secondary)]'}`}>
                    {sec} วิ
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              เมื่อเริ่มเกม ระบบจะแจก <strong>ตระกูลนักลงทุน (A–F)</strong> และ <strong>การ์ดอิทธิพล 5 ใบ</strong> ให้ทุกคนทันที!
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
