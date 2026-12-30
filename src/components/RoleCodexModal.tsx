import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';
import { ROLE_DEFINITIONS, ROLE_IDS } from '../../shared/roles.ts';
import type { RoleId } from '../../shared/types.ts';
import { soundEngine } from '../lib/audio.ts';
import { RoleArt } from './RoleArt.tsx';

type FilterKey = 'ALL' | 'VILLAGE' | 'WOLF' | 'SOLO';

export function RoleCodexModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [selectedId, setSelectedId] = useState<RoleId>('werewolf');

  const list = ROLE_IDS.map((id) => ROLE_DEFINITIONS[id]).filter(
    (r) => filter === 'ALL' || r.faction === filter
  );
  const selected = ROLE_DEFINITIONS[selectedId];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A10]/82 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative flex max-h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-sm border border-[#D9B66F]/40 bg-[#131723] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9B66F]/20 px-6 py-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-wider text-[#F1EBDD]">
                  Bộ sưu tập {ROLE_IDS.length} vai trò
                </h2>
                <p className="text-xs text-[#F1EBDD]/68">
                  Role Registry đầy đủ với luật tương tác, điều kiện thất bại và thắng lợi
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 rounded-sm bg-[#0D1018] p-1">
                  {(
                    [
                      ['ALL', `Tất cả (${ROLE_IDS.length})`],
                      ['VILLAGE', 'Phe Dân'],
                      ['WOLF', 'Phe Sói'],
                      ['SOLO', 'Thứ ba'],
                    ] as Array<[FilterKey, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setFilter(key);
                      }}
                      className={`whitespace-nowrap cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                        filter === key
                          ? 'bg-[#7564D8] text-[#F1EBDD]'
                          : 'text-[#F1EBDD]/70 hover:text-[#F1EBDD]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng"
                  className="cursor-pointer rounded-sm p-2 text-[#F1EBDD]/65 hover:bg-[#1F2435]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="grid flex-1 gap-0 overflow-hidden md:grid-cols-[1.2fr_1fr]">
              <div className="gothic-scroll grid grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3 lg:grid-cols-4">
                {list.map((role) => {
                  const active = role.id === selectedId;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playCardFlip();
                        setSelectedId(role.id);
                      }}
                      className={`group relative cursor-pointer overflow-hidden rounded-sm border text-left transition-all ${
                        active
                          ? 'border-[#D9B66F] ring-1 ring-[#D9B66F]/50'
                          : 'border-[#F1EBDD]/12 hover:border-[#D9B66F]/50'
                      }`}
                    >
                      <div className="aspect-[3/4] w-full">
                        <RoleArt roleId={role.id} className="h-full w-full" />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10131C] via-transparent to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-2">
                        <p className="font-sans text-xs font-bold leading-tight text-[#F1EBDD]">
                          {role.name}
                        </p>
                        <p className="text-[10px] text-[#D9B66F]/90">{role.factionLabel}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="gothic-scroll overflow-y-auto border-t border-[#D9B66F]/15 bg-[#0F121C] p-6 md:border-l md:border-t-0">
                <div className="flex items-start gap-4">
                  <div className="w-28 shrink-0 overflow-hidden rounded-sm border border-[#D9B66F]/45">
                    <div className="aspect-[3/4]">
                      <RoleArt roleId={selected.id} className="h-full w-full" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium tracking-wider text-[#D9B66F]">
                      {selected.factionLabel} · {selected.englishName}
                    </p>
                    <h3 className="font-sans mt-1 text-2xl font-bold text-[#F1EBDD]">
                      {selected.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#F1EBDD]/82">
                      {selected.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="gold-rule my-5" />

                <dl className="space-y-3.5 text-sm">
                  <div>
                    <dt className="font-semibold text-[#D9B66F]">Kỹ năng</dt>
                    <dd className="mt-1 leading-relaxed text-[#F1EBDD]/86">{selected.abilityDesc}</dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="font-semibold text-[#D9B66F]">Thời điểm</dt>
                      <dd className="mt-0.5 text-xs text-[#F1EBDD]/82">{selected.actionTiming}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#D9B66F]">Số lần dùng</dt>
                      <dd className="mt-0.5 text-xs text-[#F1EBDD]/82">{selected.usesLimit}</dd>
                    </div>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#D9B66F]">Đối tượng hợp lệ</dt>
                    <dd className="mt-0.5 text-[#F1EBDD]/82">{selected.validTargets}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#D9B66F]">Điều kiện thất bại</dt>
                    <dd className="mt-0.5 text-[#F1EBDD]/82">{selected.failCondition}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#D9B66F]">Quy tắc tương tác</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#F1EBDD]/82">{selected.interactions}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#D9B66F]">Điều kiện chiến thắng</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#F1EBDD]/86">{selected.winCondition}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#D9B66F]">Mẹo chơi</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#F1EBDD]/78">{selected.usageTip}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
