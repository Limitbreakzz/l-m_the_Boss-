import { Briefcase, Check, Crown, DollarSign, Handshake, Layers, MessageCircle, Minus, Plane, Plus, Send, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CLAN_COLORS, GameTopBar, PlayerAvatar, TimerBar } from '../components/CommonUI';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

export function PlayingPage() {
  const { gameState, drawAndPass, proposeDeal, respondProposal, playCard, sendChat, error } = useGameStore();
  const [split, setSplit] = useState({});
  const [travelTarget, setTravelTarget] = useState('');
  const [wildClan, setWildClan] = useState('A');
  const [chatDraft, setChatDraft] = useState('');

  const deal = gameState?.currentDeal;
  const players = gameState?.players ?? [];
  const me = gameState?.me;

  useEffect(() => {
    if (!deal || !me) return;
    setSplit({ [me.id]: 1 });
    setWildClan(deal.requiredClans[0] ?? 'A');
  }, [deal?.dealNumber, gameState?.bossPlayerId]);

  if (!gameState || !deal || !me) return null;

  const isBoss = gameState.bossPlayerId === me.id;
  const bossPlayer = players.find((p) => p.id === gameState.bossPlayerId);
  const prop = gameState.activeProposal;
  const totalAllocated = Object.values(split).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const isInvited = Boolean(prop && me.id in prop.shareSplit && me.id !== prop.bossId);
  const myResponse = prop?.responses?.[me.id];

  const adjustShare = (pid, delta) => {
    setSplit((prev) => {
      const next = Math.max(0, (prev[pid] || 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[pid];
      else copy[pid] = next;
      return copy;
    });
  };

  const handlePropose = async () => {
    const ok = await proposeDeal(split);
    if (ok) sound.deal();
  };

  const handlePlayCard = async (card) => {
    if (card.kind === 'TRAVEL') {
      const targetId = travelTarget || players.find((p) => p.id !== me.id)?.id;
      const ok = await playCard(card.id, targetId);
      if (ok) sound.boss();
      return;
    }
    if (card.kind === 'WILD_CLAN') {
      const ok = await playCard(card.id, undefined, wildClan);
      if (ok) sound.deal();
      return;
    }
    const ok = await playCard(card.id);
    if (ok) sound.boss();
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    if (await sendChat(chatDraft.trim())) setChatDraft('');
  };

  return (
    <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-4 py-4 sm:px-5">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel={`ดีลที่ ${gameState.dealsCompleted + 1}/${gameState.config.targetDeals}`} />
      <TimerBar timer={gameState.timer} label={prop ? `กำลังเจรจาข้อเสนอของบอส ${prop.bossName}` : `ตาของบอส ${bossPlayer?.name ?? ''}`} />

      {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300">{error}</div>}

      {/* กระดานดีลธุรกิจปัจจุบัน */}
      <section className="tabletop-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-boss)]">
              <Briefcase className="h-4 w-4" />
              ดีล #{deal.dealNumber} (ปิดไปแล้ว {gameState.dealsCompleted}/{gameState.config.targetDeals})
            </div>
            <h1 className="mt-0.5 font-display text-2xl font-bold">{deal.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[var(--ink-secondary)]">ตระกูลที่ต้องร่วมดีล:</span>
              {deal.requiredClans.map((c) => (
                <span key={c} className={`inline-flex h-6 items-center rounded-md px-2.5 text-xs font-bold ${CLAN_COLORS[c]}`}>
                  ตระกูล {c}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-4 py-2.5 text-center">
              <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">จำนวนหุ้น</div>
              <div className="font-mono-code text-xl font-bold">{deal.shares} หุ้น</div>
            </div>
            <div className="rounded-xl border border-[var(--accent-cash)]/40 bg-[var(--accent-cash)]/10 px-4 py-2.5 text-center">
              <div className="text-[11px] font-semibold text-[var(--accent-cash)]">มูลค่าต่อหุ้น</div>
              <div className="font-mono-code text-xl font-bold text-[var(--accent-cash)]">${deal.millionPerShare}M</div>
            </div>
            <div className="hidden rounded-xl border border-[var(--accent-boss)]/40 bg-[var(--accent-boss)]/10 px-4 py-2.5 text-center sm:block">
              <div className="text-[11px] font-semibold text-[var(--accent-boss)]">มูลค่ารวม</div>
              <div className="font-mono-code text-xl font-bold text-[var(--accent-boss)]">${deal.shares * deal.millionPerShare}M</div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="flex flex-col gap-4">
          {/* โต๊ะนักลงทุนทุกคน */}
          <section className="tabletop-card rounded-2xl p-4 sm:p-5">
            <h2 className="mb-3 font-display text-sm font-bold text-[var(--ink-secondary)]">ผู้เล่นและตระกูลนักลงทุนในมือ</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {players.map((p) => {
                const pIsBoss = p.id === gameState.bossPlayerId;
                const pShare = prop ? prop.shareSplit[p.id] : split[p.id];
                return (
                  <div key={p.id} className={`rounded-xl border p-3.5 ${pIsBoss ? 'border-[var(--accent-boss)] bg-[var(--accent-boss)]/8' : 'border-[var(--border-card)] bg-[var(--bg-table)]'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PlayerAvatar name={p.name} avatar={p.avatar} isBot={p.isBot} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-bold">{p.name}</span>
                            {pIsBoss && <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-boss)] px-2 py-0.5 text-[10px] font-bold text-white"><Crown className="h-2.5 w-2.5" />บอส</span>}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                            <span className="font-mono-code font-bold text-[var(--accent-cash)]">${p.cashMillion}M</span>
                            <span>· การ์ด {p.handCount} ใบ</span>
                          </div>
                        </div>
                      </div>

                      {isBoss && !prop && (
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => adjustShare(p.id, -1)} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)]"><Minus className="h-3 w-3" /></button>
                          <span className="font-mono-code w-6 text-center text-sm font-bold">{split[p.id] || 0}</span>
                          <button type="button" disabled={totalAllocated >= deal.shares} onClick={() => adjustShare(p.id, 1)} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"><Plus className="h-3 w-3" /></button>
                        </div>
                      )}
                      {prop && pShare > 0 && (
                        <span className="rounded-lg bg-[var(--accent-cash)]/15 px-2.5 py-1 text-xs font-bold text-[var(--accent-cash)]">
                          {pShare} หุ้น (${pShare * deal.millionPerShare}M)
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {p.clans.map((c) => {
                        const traveling = p.travelingClans.includes(c);
                        return (
                          <span key={c} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${traveling ? 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] line-through opacity-60' : CLAN_COLORS[c]}`}>
                            {traveling && <Plane className="h-3 w-3" />} ตระกูล {c}
                          </span>
                        );
                      })}
                      {p.activeDealClans.map((c) => (
                        <span key={`tmp-${c}`} className={`inline-flex items-center gap-1 rounded-md border border-dashed border-white/60 px-2 py-0.5 text-[11px] font-bold ${CLAN_COLORS[c]}`}>
                          +{c} (การ์ด)
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* แผงควบคุมการเจรจา */}
            <div className="mt-4 border-t border-[var(--border-card)] pt-4">
              {prop ? (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-[var(--accent-boss)]">
                    ข้อเสนอจากบอส {prop.bossName} — รอผู้เล่นที่ได้รับเชิญตอบรับ
                  </div>
                  {isInvited && !myResponse ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button type="button" onClick={() => void respondProposal('ACCEPT')} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-cash)] text-sm font-bold text-white hover:opacity-95">
                        <Check className="h-4 w-4" /> ยอมรับ (+${prop.shareSplit[me.id] * deal.millionPerShare}M)
                      </button>
                      <button type="button" onClick={() => void respondProposal('REJECT')} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 text-sm font-bold text-red-700 hover:bg-red-500 hover:text-white dark:text-red-300">
                        <X className="h-4 w-4" /> ปฏิเสธข้อเสนอ
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[var(--bg-table)] px-4 py-3 text-xs text-[var(--ink-secondary)]">
                      {myResponse === 'ACCEPT' ? 'คุณกดยอมรับข้อเสนอแล้ว กำลังรอผู้เล่นคนอื่น…' : 'คุณสามารถลงการ์ด I’m the Boss! หรือ STOP! จากมือด้านล่างเพื่อแทรกแซงดีลนี้ได้!'}
                    </div>
                  )}
                </div>
              ) : isBoss ? (
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="text-xs text-[var(--ink-secondary)]">
                    จัดสรรหุ้นแล้ว <strong className="font-mono-code text-[var(--ink-primary)]">{totalAllocated}/{deal.shares}</strong> หุ้น (ต้องครอบคลุมตระกูล {deal.requiredClans.join(', ')})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void drawAndPass()} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-4 text-xs font-bold hover:bg-[var(--bg-subtle)]">
                      <Layers className="h-3.5 w-3.5" /> จั่วการ์ด 3 ใบ (ข้ามตา)
                    </button>
                    <button type="button" disabled={totalAllocated !== deal.shares} onClick={() => void handlePropose()} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-boss)] px-5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-45">
                      <Handshake className="h-4 w-4" /> ยื่นข้อเสนอปิดดีล!
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[var(--ink-secondary)]">
                  กำลังรอบอส <strong>{bossPlayer?.name}</strong> ยื่นข้อเสนอแบ่งหุ้น (หรือคุณลงการ์ดอิทธิพลจากมือด้านล่างได้เลย!)
                </div>
              )}
            </div>
          </section>

          {/* การ์ดอิทธิพลในมือ */}
          <section className="tabletop-card rounded-2xl p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-display text-sm font-bold">
                <Sparkles className="h-4 w-4 text-[var(--accent-boss)]" />
                การ์ดอิทธิพลในมือของคุณ ({me.hand.length} ใบ)
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select aria-label="เลือกเป้าหมายส่งไปดูงาน" value={travelTarget} onChange={(e) => setTravelTarget(e.target.value)} className="rounded-lg border border-[var(--border-card)] bg-[var(--bg-table)] px-2 py-1 text-xs">
                  <option value="">เป้าส่งไปดูงาน: อัตโนมัติ</option>
                  {players.filter((p) => p.id !== me.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select aria-label="เลือกตระกูลสำหรับการ์ดญาติผู้ใหญ่" value={wildClan} onChange={(e) => setWildClan(e.target.value)} className="rounded-lg border border-[var(--border-card)] bg-[var(--bg-table)] px-2 py-1 text-xs">
                  {['A', 'B', 'C', 'D', 'E', 'F'].map((c) => <option key={c} value={c}>ญาติผู้ใหญ่ → ตระกูล {c}</option>)}
                </select>
              </div>
            </div>

            {me.hand.length === 0 ? (
              <p className="rounded-xl bg-[var(--bg-table)] py-6 text-center text-xs text-[var(--ink-secondary)]">ไม่มีการ์ดในมือ (จั่วเพิ่มได้ในตาที่เป็นบอส)</p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {me.hand.map((card) => (
                  <button key={card.id} type="button" onClick={() => void handlePlayCard(card)} className="flex flex-col justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] p-3 text-left transition-colors hover:border-[var(--accent-boss)] hover:bg-[var(--accent-boss)]/8">
                    <div>
                      <div className="flex items-center justify-between gap-1 text-xs font-bold">
                        <span>{card.title}</span>
                        {card.kind === 'IM_THE_BOSS' && <Crown className="h-3.5 w-3.5 text-[var(--accent-boss)]" />}
                        {card.kind === 'STOP' && <ShieldAlert className="h-3.5 w-3.5 text-red-500" />}
                        {card.kind === 'BONUS_CASH' && <DollarSign className="h-3.5 w-3.5 text-[var(--accent-cash)]" />}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[var(--ink-secondary)]">{card.desc}</p>
                    </div>
                    <span className="mt-2 inline-block text-[11px] font-bold text-[var(--accent-boss)]">แตะเพื่อใช้การ์ด →</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ขวา: บันทึกเหตุการณ์ + แชตเจรจา */}
        <div className="flex flex-col gap-4">
          <section className="tabletop-card rounded-2xl p-4">
            <h3 className="mb-2.5 font-display text-sm font-bold text-[var(--ink-secondary)]">บันทึกเหตุการณ์บนโต๊ะ</h3>
            <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {gameState.logs.map((l) => (
                <div key={l.id} className="rounded-lg bg-[var(--bg-table)] px-3 py-2">{l.text}</div>
              ))}
            </div>
          </section>

          <section className="tabletop-card flex flex-col rounded-2xl p-4">
            <h3 className="mb-2.5 flex items-center gap-1.5 font-display text-sm font-bold text-[var(--ink-secondary)]">
              <MessageCircle className="h-4 w-4" /> แชตเจรจาต่อรอง
            </h3>
            <div className="mb-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
              {gameState.messages.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--ink-secondary)]">ต่อรองหุ้นหรือบลัฟคู่แข่งได้ที่นี่</p>
              ) : gameState.messages.map((m) => (
                <div key={m.id} className="rounded-xl bg-[var(--bg-table)] px-3 py-2 text-xs">
                  <span className="font-bold text-[var(--accent-boss)]">{m.playerName}: </span>{m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-1.5">
              <input type="text" maxLength={240} placeholder="พิมพ์ต่อรอง…" value={chatDraft} onChange={(e) => setChatDraft(e.target.value)} className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 text-xs" />
              <button type="submit" disabled={!chatDraft.trim()} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-boss)] text-white disabled:opacity-40"><Send className="h-3.5 w-3.5" /></button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
