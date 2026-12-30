import { motion } from 'framer-motion';
import { BookOpen, Globe, History, KeyRound, Play, Plus, Sparkles, User, Volume2, VolumeX } from 'lucide-react';
import { ROLE_DEFINITIONS, ROLE_IDS } from '../../shared/roles.ts';
import type { RoleId } from '../../shared/types.ts';
import { soundEngine } from '../lib/audio.ts';
import { RoleArt } from './RoleArt.tsx';

const SHOWCASE_ROLES: RoleId[] = ['werewolf', 'seer', 'witch', 'guard'];

export function HomeView({
  onPlayNow,
  onCreateRoom,
  onJoinRoom,
  onOpenPublicRooms,
  onOpenAuth,
  userNickname,
  onOpenRules,
  onOpenCodex,
  onOpenHistory,
  muted,
  onToggleMute,
  volume,
  onVolumeChange,
  reducedMotion,
  onToggleMotion,
}: {
  onPlayNow: () => void;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onOpenPublicRooms: () => void;
  onOpenAuth: () => void;
  userNickname: string | null;
  onOpenRules: () => void;
  onOpenCodex: () => void;
  onOpenHistory: () => void;
  muted: boolean;
  onToggleMute: () => void;
  volume: number;
  onVolumeChange: (v: number) => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
}) {
  return (
    <div className="relative z-10 flex min-h-[calc(100vh-73px)] flex-col">
      {/* Main Hero Frame */}
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 py-14 text-center lg:py-20">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-xs font-medium tracking-[0.28em] text-[#D9B66F]"
        >
          Ngôi làng cuối cùng · Quản trò tự động · Multiplayer trực tuyến
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08 }}
          className="font-display mt-5 text-[clamp(2.6rem,6.5vw,5.4rem)] font-bold leading-[1.06] tracking-[0.12em] text-[#F1EBDD] drop-shadow-[0_6px_32px_rgba(16,19,28,0.95)]"
          style={{ textWrap: 'balance' }}
        >
          THE LAST NIGHT
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="gold-rule my-5 w-64 max-w-full"
        />

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="font-lore max-w-2xl text-xl leading-relaxed text-[#F1EBDD]/88 md:text-2xl"
          style={{ textWrap: 'balance' }}
        >
          Ma Sói Online phong cách Dark Fantasy. Bước vào màn sương giữa rừng sâu, nơi mọi ánh nhìn đều ẩn giấu dối trá và tiếng chuông bình minh định đoạt sinh tử.
        </motion.p>

        {/* Focal CTA Group */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.34 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              soundEngine.playClick();
              soundEngine.startAmbient();
              onPlayNow();
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-sm border border-[#D9B66F]/85 bg-gradient-to-b from-[#8A78EA] to-[#6351C7] px-9 py-4 font-display text-base font-bold tracking-[0.14em] text-[#F1EBDD] shadow-[0_12px_40px_rgba(117,100,216,0.45)] transition-shadow hover:shadow-[0_14px_48px_rgba(217,182,111,0.3)]"
          >
            <Play className="h-4 w-4 fill-current" />
            PLAY NOW
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              soundEngine.playClick();
              onCreateRoom();
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm border border-[#D9B66F]/40 bg-[#10131C]/72 px-6 py-4 text-sm font-semibold text-[#F1EBDD] backdrop-blur-sm transition-colors hover:border-[#D9B66F]/80 hover:bg-[#191E2D]"
          >
            <Plus className="h-4 w-4 text-[#D9B66F]" />
            Tạo phòng chơi
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              soundEngine.playClick();
              onJoinRoom();
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm border border-[#F1EBDD]/20 bg-[#10131C]/72 px-6 py-4 text-sm font-semibold text-[#F1EBDD]/90 backdrop-blur-sm transition-colors hover:border-[#7564D8]/75 hover:bg-[#191E2D]"
          >
            <KeyRound className="h-4 w-4 text-[#7564D8]" />
            Tham gia bằng mã
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              soundEngine.playClick();
              onOpenPublicRooms();
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm border border-[#D9B66F]/28 bg-[#10131C]/72 px-6 py-4 text-sm font-semibold text-[#F1EBDD]/90 backdrop-blur-sm transition-colors hover:border-[#D9B66F]/70 hover:bg-[#191E2D]"
          >
            <Globe className="h-4 w-4 text-[#D9B66F]" />
            Phòng công khai
          </motion.button>
        </motion.div>

        {/* Secondary menu links matching indie game title screen */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.48 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-[#F1EBDD]/78"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenAuth();
            }}
            className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[#D9B66F]"
          >
            <User className="h-4 w-4 text-[#D9B66F]" />
            {userNickname ? `Tài khoản: ${userNickname}` : 'Tài khoản'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenRules();
            }}
            className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[#D9B66F]"
          >
            <BookOpen className="h-4 w-4" />
            Hướng dẫn luật chơi
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenCodex();
            }}
            className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[#D9B66F]"
          >
            <Sparkles className="h-4 w-4" />
            Bộ sưu tập {ROLE_IDS.length} vai trò
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenHistory();
            }}
            className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[#D9B66F]"
          >
            <History className="h-4 w-4" />
            Lịch sử trận đấu
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[#D9B66F]"
            >
              {muted || volume <= 0.01 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="sr-only sm:not-sr-only">Âm lượng</span>
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Điều chỉnh âm lượng"
              className="h-1 w-20 cursor-pointer accent-[#D9B66F]"
            />
          </div>
          <button
            type="button"
            onClick={onToggleMotion}
            className="cursor-pointer transition-colors hover:text-[#D9B66F]"
          >
            {reducedMotion ? 'Hiệu ứng: Giảm' : 'Hiệu ứng: Đầy đủ'}
          </button>
        </motion.div>
      </section>

      {/* Painted Tarot Role Showcase Band */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-16 pt-4">
        <div className="mb-8 flex flex-col items-center justify-between gap-3 border-t border-[#D9B66F]/20 pt-10 sm:flex-row">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wider text-[#F1EBDD]">
              Những Kẻ Bước Trong Đêm
            </h2>
            <p className="mt-1 text-sm text-[#F1EBDD]/68">
              {ROLE_IDS.length} vai trò thuộc 3 phe có luật chơi, thứ tự gọi và tương tác xung đột rõ ràng trên máy chủ.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenCodex();
            }}
            className="cursor-pointer border-b border-[#D9B66F]/60 pb-0.5 text-sm font-medium text-[#D9B66F] transition-colors hover:text-[#F1EBDD]"
          >
            Xem toàn bộ {ROLE_IDS.length} nhân vật
          </button>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {SHOWCASE_ROLES.map((roleId, i) => {
            const role = ROLE_DEFINITIONS[roleId];
            return (
              <motion.button
                key={roleId}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1 + i * 0.08 }}
                whileHover={{ y: -6 }}
                onClick={() => {
                  soundEngine.playCardFlip();
                  onOpenCodex();
                }}
                className="group relative cursor-pointer overflow-hidden rounded-sm border border-[#D9B66F]/28 bg-[#151926] text-left transition-colors hover:border-[#D9B66F]/75"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <RoleArt
                    roleId={roleId}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#10131C] via-[#10131C]/28 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-xs font-medium tracking-wider text-[#D9B66F]">
                    {role.factionLabel}
                  </p>
                  <h3 className="font-sans mt-0.5 text-lg font-bold text-[#F1EBDD]">
                    {role.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F1EBDD]/78">
                    {role.shortDesc}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
