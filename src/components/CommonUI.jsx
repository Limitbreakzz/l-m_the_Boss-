import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Bot, Briefcase, CheckCircle2, Clock, Crown, DollarSign, LogOut, Moon, Sun, User, UserX, Volume2, VolumeX, Wifi, WifiOff, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { isSoundMuted, setSoundMuted } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

export const CLAN_COLORS = {
  A: 'bg-red-600 text-white',
  B: 'bg-blue-600 text-white',
  C: 'bg-emerald-600 text-white',
  D: 'bg-amber-500 text-white',
  E: 'bg-violet-600 text-white',
  F: 'bg-orange-600 text-white',
};

export function PlayerAvatar({ name, avatar, isBot = false, size = 'md' }) {
  const sizeClass = size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';
  const iconSize = size === 'lg' ? 'h-5 w-5' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  if (avatar && avatar.startsWith('data:image/')) {
    return <img src={avatar} alt={`รูปโปรไฟล์ของ ${name}`} className={`${sizeClass} shrink-0 rounded-full object-cover ring-2 ring-[var(--border-card)]`} />;
  }
  if (isBot) {
    return (
      <div aria-hidden="true" className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[var(--accent-deal)]/30 bg-[var(--accent-deal)]/12 text-[var(--accent-deal)]`}>
        <Bot className={iconSize} />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-table)] text-[var(--accent-boss)]`}>
      <User className={iconSize} />
    </div>
  );
}

export function QrCodeBox({ roomCode, size = 88 }) {
  const [dataUrl, setDataUrl] = useState('');
  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/?room=${encodeURIComponent(roomCode)}`, {
      width: size * 2, margin: 1, color: { dark: '#1a1815', light: '#ffffff' },
    }).then(setDataUrl).catch(() => setDataUrl(''));
  }, [roomCode, size]);
  return (
    <div className="rounded-2xl border border-[var(--border-card)] bg-white p-1.5 shadow-xs">
      {dataUrl ? <img src={dataUrl} alt={`QR ห้อง ${roomCode}`} width={size} height={size} className="block rounded-lg" /> : <div style={{ width: size, height: size }} />}
    </div>
  );
}

export function UtilityBar({ showLeave = false, rulesLabel = 'กติกา' }) {
  const { theme, toggleTheme, setRulesOpen, leaveRoom } = useGameStore();
  const [muted, setMuted] = useState(isSoundMuted);
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <button type="button" onClick={() => setRulesOpen(true)} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-3 text-xs font-semibold transition-colors hover:bg-[var(--bg-subtle)]">
        <BookOpen className="h-3.5 w-3.5" />
        <span>{rulesLabel}</span>
      </button>
      <button type="button" onClick={() => { const n = !muted; setMuted(n); setSoundMuted(n); }} aria-label="เปิดปิดเสียง" className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)]">
        {muted ? <VolumeX className="h-4 w-4 text-[var(--ink-secondary)]" /> : <Volume2 className="h-4 w-4" />}
      </button>
      <button type="button" onClick={toggleTheme} aria-label="สลับโหมดสี" className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)]">
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>
      {showLeave && (
        <button type="button" onClick={() => void leaveRoom()} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 text-xs font-semibold text-red-700 hover:bg-red-500/20 dark:text-red-300">
          <LogOut className="h-3.5 w-3.5" />
          <span>ออกจากห้อง</span>
        </button>
      )}
    </div>
  );
}

export function GameTopBar({ roomCode, phaseLabel }) {
  const { connected } = useGameStore();
  return (
    <header className="tabletop-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-cash)] font-display text-sm font-bold text-white">IB</div>
        <span translate="no" className="font-display text-base font-bold tracking-tight">I’m the Boss!</span>
        <span translate="no" className="font-mono-code rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-bold tracking-wider">{roomCode}</span>
        <span className="hidden rounded-full bg-[var(--accent-boss)]/15 px-2.5 py-0.5 text-xs font-bold text-[var(--accent-boss)] sm:inline-block">{phaseLabel}</span>
        {connected ? <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <WifiOff className="h-3.5 w-3.5 text-amber-600" />}
      </div>
      <UtilityBar showLeave />
    </header>
  );
}

export function TimerBar({ timer, label }) {
  const duration = timer?.durationSec || 0;
  const remaining = timer?.remainingSec || 0;
  const pct = duration > 0 ? Math.max(0, Math.min(100, (remaining / duration) * 100)) : 0;
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  return (
    <div className="tabletop-card rounded-2xl px-4 py-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-boss)]" />
          {label}
        </span>
        <span className="font-mono-code text-sm font-bold tabular-nums">{m}:{String(s).padStart(2, '0')}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div style={{ width: `${pct}%` }} className="h-full rounded-full bg-[var(--accent-boss)] transition-all duration-500" />
      </div>
    </div>
  );
}

export function PlayerList({ players, myId, showReady = false, canKick = false, onKick }) {
  return (
    <ul className="space-y-2">
      <AnimatePresence initial={false}>
        {players.map((p, idx) => {
          const isMe = p.id === myId;
          return (
            <motion.li key={p.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 ${isMe ? 'border-[var(--accent-boss)]/50 bg-[var(--accent-boss)]/8' : 'border-[var(--border-card)] bg-[var(--bg-table)]'}`}>
              <div className="flex min-w-0 items-center gap-3">
                <PlayerAvatar name={p.name} avatar={p.avatar} isBot={p.isBot} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-code text-xs font-semibold text-[var(--ink-secondary)]">#{String(idx + 1).padStart(2, '0')}</span>
                    <span className="truncate text-sm font-bold">{p.name}</span>
                    {isMe && <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">คุณ</span>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {p.isHost && <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300"><Crown className="h-3 w-3" />หัวหน้าห้อง</span>}
                    {p.isBot && <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-deal)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-deal)]"><Bot className="h-3 w-3" />บอท</span>}
                    {showReady && p.isReady && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-3 w-3" />พร้อม</span>}
                  </div>
                </div>
              </div>
              {canKick && !isMe && onKick && (
                <button type="button" onClick={() => onKick(p.id)} className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-red-500/15 hover:text-red-600">
                  <UserX className="h-3.5 w-3.5" />
                </button>
              )}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

export function RulesModal() {
  const { rulesOpen, setRulesOpen } = useGameStore();
  return (
    <AnimatePresence>
      {rulesOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setRulesOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} onClick={(e) => e.stopPropagation()} className="tabletop-card max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-card)] pb-3">
              <h2 className="font-display text-xl font-bold">กติกาเกม I’m the Boss! (อย่าซ่ากับบอส)</h2>
              <button type="button" onClick={() => setRulesOpen(false)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)]"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <div className="rounded-xl border border-[var(--accent-boss)]/35 bg-[var(--accent-boss)]/8 p-3.5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--accent-boss)]"><Briefcase className="h-4 w-4" />เป้าหมาย: สะสมเงินสด ($M) ให้มากที่สุด!</div>
                <p className="mt-1">ผู้เล่นทุกคนจะถือครองตระกูลนักลงทุน (A–F) และการ์ดอิทธิพล 5 ใบ เพื่อเจรจาปิดดีลธุรกิจบนกระดาน</p>
              </div>
              <ol className="list-decimal space-y-1.5 rounded-xl bg-[var(--bg-table)] p-4 pl-7">
                <li><strong>ตาของบอส</strong> — เลือก <strong>จั่วการ์ดอิทธิพล 3 ใบ</strong> (แล้วส่งไม้ต่อ) หรือ <strong>ยื่นข้อเสนอแบ่งหุ้น</strong> ให้เจ้าของตระกูลนักลงทุนที่จำเป็นในดีลนั้น</li>
                <li><strong>การเจรจา</strong> — ผู้เล่นที่ได้รับเชิญสามารถกด <strong>ยอมรับ</strong> หรือ <strong>ปฏิเสธ</strong> เพื่อต่อรองหุ้นเพิ่ม</li>
                <li><strong>การ์ดอิทธิพล (เล่นขัดจังหวะได้ตลอด!)</strong> — ใช้ <strong>I’m the Boss!</strong> แย่งตำแหน่งบอส, <strong>STOP!</strong> ล้มข้อเสนอ, <strong>ไปดูงาน</strong> ส่งคู่แข่งออกนอกดีล, <strong>บัตรเชิญ/ญาติผู้ใหญ่</strong> เข้าร่วมดีลแทนตระกูลที่ขาด</li>
                <li><strong>ปิดดีลและชนะเกม</strong> — เมื่อทุกคนในข้อเสนอยอมรับ เงินจะถูกจ่ายทันที ครบจำนวนดีลที่กำหนด ใครรวยที่สุดชนะ!</li>
              </ol>
              <div className="flex items-center gap-2 rounded-xl border border-[var(--accent-cash)]/35 bg-[var(--accent-cash)]/8 p-3 font-semibold text-[var(--accent-cash)]">
                <DollarSign className="h-4 w-4 shrink-0" />
                เคล็ดลับ: แบ่งหุ้นให้เจ้าของตระกูลอย่างคุ้มค่า ไม่งั้นอาจโดนปฏิเสธหรือโดนแย่งเป็นบอส!
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
