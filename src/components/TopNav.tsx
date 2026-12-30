import { motion } from 'framer-motion';
import { soundEngine } from '../lib/audio.ts';

export function TopNav({
  onGoHome,
  onOpenRules,
  onOpenCodex,
  onOpenHistory,
  onOpenJoin,
  onPlayNow,
  inGame,
}: {
  onGoHome: () => void;
  onOpenRules: () => void;
  onOpenCodex: () => void;
  onOpenHistory: () => void;
  onOpenJoin: () => void;
  onPlayNow: () => void;
  inGame: boolean;
}) {
  return (
    <header className="relative z-30 flex items-center justify-between gap-8 border-b border-[#D9B66F]/15 bg-[#10131C]/72 px-6 py-4 backdrop-blur-md lg:px-10">
      {/* Zone 1: Single wordmark */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onGoHome();
        }}
        className="font-display whitespace-nowrap shrink-0 cursor-pointer text-lg font-bold tracking-[0.14em] text-[#F1EBDD] transition-colors hover:text-[#D9B66F]"
      >
        THE LAST NIGHT
      </button>

      {/* Zone 2: 4 clean single-line navigation links */}
      <nav className="hidden items-center gap-7 text-sm font-medium text-[#F1EBDD]/78 md:flex">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenRules();
          }}
          className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#D9B66F]"
        >
          Luật chơi
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenCodex();
          }}
          className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#D9B66F]"
        >
          Nhân vật
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenHistory();
          }}
          className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#D9B66F]"
        >
          Lịch sử
        </button>
        {!inGame && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenJoin();
            }}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#D9B66F]"
          >
            Vào phòng
          </button>
        )}
      </nav>

      {/* Zone 3: 1 primary action */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          soundEngine.playClick();
          onPlayNow();
        }}
        className="whitespace-nowrap shrink-0 cursor-pointer rounded-sm border border-[#D9B66F]/70 bg-[#7564D8] px-5 py-2 text-sm font-semibold text-[#F1EBDD] shadow-[0_0_24px_rgba(117,100,216,0.32)] transition-colors hover:bg-[#8474E4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B66F]"
      >
        {inGame ? 'Trang chủ' : 'Chơi ngay'}
      </motion.button>
    </header>
  );
}
