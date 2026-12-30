import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ROLE_DEFINITIONS, getDeathCauseLabel, getNightStepLabel } from '../../shared/roles.ts';
import type { MatchRecord } from '../../shared/types.ts';
import { PlayerAvatarBadge } from './RoleArt.tsx';

export function HistoryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch('/api/history')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.matches)) setMatches(d.matches);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A10]/82 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border border-[#D9B66F]/40 bg-[#141824] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D9B66F]/20 px-6 py-4">
              <h2 className="font-display text-2xl font-bold tracking-wider text-[#F1EBDD]">
                Lịch sử trận đấu
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="cursor-pointer rounded-sm p-2 text-[#F1EBDD]/65 hover:bg-[#1F2435] hover:text-[#F1EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="gothic-scroll flex-1 overflow-y-auto px-6 py-5">
              {loading && (
                <p className="py-10 text-center text-sm text-[#F1EBDD]/65">
                  Đang mở biên niên sử ngôi làng...
                </p>
              )}
              {!loading && matches.length === 0 && (
                <div className="py-12 text-center">
                  <p className="font-lore text-xl text-[#F1EBDD]/80">
                    Chưa có trận đấu nào được ghi chép.
                  </p>
                  <p className="mt-2 text-sm text-[#F1EBDD]/55">
                    Hãy tạo phòng và hoàn tất một ván chơi để lưu lại chiến tích.
                  </p>
                </div>
              )}
              {!loading && matches.length > 0 && (
                <div className="space-y-4">
                  {matches.map((m) => {
                    const isOpen = expandedId === m.id;
                    return (
                      <article
                        key={m.id}
                        className="rounded-sm border border-[#D9B66F]/22 bg-[#0E111A]/85 p-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-[#D9B66F]">
                            {m.winnerTitle}
                          </h3>
                          <span className="font-mono text-xs tabular-nums text-[#F1EBDD]/55">
                            {m.roomName ? `${m.roomName} · ` : ''}Phòng {m.roomCode} · {m.daysPlayed}{' '}
                            ngày · {new Date(m.endedAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#F1EBDD]/80">{m.winnerReason}</p>
                        <div className="mt-2 flex flex-wrap gap-4 font-mono text-[11px] text-[#F1EBDD]/62">
                          <span>Kỹ năng đã dùng: {m.stats?.abilitiesUsed ?? 0}</span>
                          <span>Lây nhiễm: {m.stats?.infectedIds?.length ?? 0}</span>
                          <span>Lượt đêm: {m.nightHistory?.length ?? 0}</span>
                          <span>Lượt bỏ phiếu: {m.voteHistory?.length ?? 0}</span>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {m.players.map((p, idx) => (
                            <div
                              key={`${m.id}-${idx}`}
                              className="flex items-center gap-2 rounded-sm bg-[#161B29] px-2.5 py-2 text-xs"
                            >
                              <PlayerAvatarBadge avatarId={p.avatarId} size={28} dead={!p.alive} />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[#F1EBDD]">
                                  {p.name}{' '}
                                  <span className={p.won ? 'text-[#D9B66F]' : 'text-[#F1EBDD]/45'}>
                                    {p.won ? '· Thắng' : ''}
                                  </span>
                                </p>
                                <p className="truncate text-[#F1EBDD]/62">
                                  {ROLE_DEFINITIONS[p.role]?.name ?? p.role}
                                  {!p.alive && p.deathCause
                                    ? ` · ${getDeathCauseLabel(p.deathCause)}`
                                    : ''}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {((m.nightHistory && m.nightHistory.length > 0) ||
                          (m.voteHistory && m.voteHistory.length > 0)) && (
                          <div className="mt-3 border-t border-[#D9B66F]/15 pt-2.5">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isOpen ? null : m.id)}
                              className="flex cursor-pointer items-center gap-1 text-xs font-medium text-[#B9ACF5] hover:text-[#D9B66F]"
                            >
                              {isOpen ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                              {isOpen ? 'Ẩn chi tiết đêm & bỏ phiếu' : 'Xem diễn biến đêm & bỏ phiếu'}
                            </button>

                            {isOpen && (
                              <div className="mt-3 space-y-2 text-xs text-[#F1EBDD]/78">
                                {m.nightHistory?.map((n) => (
                                  <p key={`n-${n.night}`} className="rounded-sm bg-[#141824] px-3 py-2">
                                    <strong className="text-[#D9B66F]">Đêm {n.night}:</strong>{' '}
                                    {n.stepsOrder.map((s) => getNightStepLabel(s)).join(' → ')} ·{' '}
                                    {n.deaths.length > 0
                                      ? n.deaths
                                          .map((d) => `${d.name} (${getDeathCauseLabel(d.cause)})`)
                                          .join(', ')
                                      : 'Không có tử vong'}
                                  </p>
                                ))}
                                {m.voteHistory?.map((v, i) => (
                                  <p
                                    key={`v-${v.day}-${i}`}
                                    className="rounded-sm bg-[#141824] px-3 py-2"
                                  >
                                    <strong className="text-[#D9B66F]">
                                      Phiếu Ngày {v.day}
                                      {v.isRevote ? ' (Lại)' : ''}:
                                    </strong>{' '}
                                    {v.lynchedName ? `Treo cổ ${v.lynchedName}` : 'Hòa / Không treo cổ'}
                                    {v.votes.length > 0
                                      ? ` (${v.votes.map((vt) => `${vt.voterName}→${vt.targetName}`).join(', ')})`
                                      : ''}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
