import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../lib/audio.ts';
import { AvatarPicker } from './AvatarPicker.tsx';

export function RoomEntryModal({
  mode,
  initialName,
  initialAvatarId,
  initialCode,
  onClose,
  onCreate,
  onJoin,
  error,
}: {
  mode: 'create' | 'join' | null;
  initialName: string;
  initialAvatarId: string;
  initialCode?: string;
  onClose: () => void;
  onCreate: (
    name: string,
    avatarId: string,
    roomName: string,
    isPublic: boolean,
    discussionDuration: number
  ) => void;
  onJoin: (code: string, name: string, avatarId: string) => void;
  error: string | null;
}) {
  const [name, setName] = useState(initialName || '');
  const [avatarId, setAvatarId] = useState(initialAvatarId || 'crow');
  const [roomCode, setRoomCode] = useState((initialCode || '').toUpperCase());
  const [roomName, setRoomName] = useState('Ngôi làng Sương Mù');
  const [isPublic, setIsPublic] = useState(true);
  const [discussionDuration, setDiscussionDuration] = useState(75);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setLocalError('Vui lòng nhập tên nhân vật của bạn.');
      return;
    }
    if (mode === 'join') {
      const cleanCode = roomCode.trim().toUpperCase();
      if (cleanCode.length < 4) {
        setLocalError('Vui lòng nhập mã phòng hợp lệ.');
        return;
      }
      setLocalError(null);
      soundEngine.playClick();
      onJoin(cleanCode, cleanName, avatarId);
      return;
    }
    setLocalError(null);
    soundEngine.playClick();
    const clampedDiscussion = Math.max(20, Math.min(300, Math.floor(Number(discussionDuration) || 75)));
    onCreate(cleanName, avatarId, roomName.trim() || 'Ngôi làng Sương Mù', isPublic, clampedDiscussion);
  };

  return (
    <AnimatePresence>
      {mode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A10]/78 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.22 }}
            className="relative w-full max-w-lg rounded-sm border border-[#D9B66F]/40 bg-[#141824] p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="absolute right-4 top-4 cursor-pointer rounded-sm p-2 text-[#F1EBDD]/65 transition-colors hover:bg-[#1F2435] hover:text-[#F1EBDD]"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-display text-2xl font-bold tracking-wider text-[#F1EBDD]">
              {mode === 'create' ? 'Tạo phòng mới' : 'Tham gia phòng chơi'}
            </h2>
            <p className="mt-1 text-sm text-[#F1EBDD]/70">
              {mode === 'create'
                ? 'Đặt tên, chọn chế độ phòng và tải ảnh đại diện để mở ngôi làng mới.'
                : 'Nhập mã phòng 6 ký tự từ chủ phòng để bước vào bàn chơi.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'create' && (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr]">
                    <div>
                      <label htmlFor="room-name-input" className="block text-sm font-medium text-[#D9B66F]">
                        Tên phòng
                      </label>
                      <input
                        id="room-name-input"
                        type="text"
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value.slice(0, 36))}
                        placeholder="Tên ngôi làng"
                        className="mt-1.5 w-full rounded-sm border border-[#D9B66F]/35 bg-[#0E1119] px-3.5 py-2.5 text-sm text-[#F1EBDD] focus:border-[#7564D8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="block text-sm font-medium text-[#D9B66F]">Chế độ</span>
                      <div className="mt-1.5 flex rounded-sm bg-[#0E1119] p-1">
                        <button
                          type="button"
                          onClick={() => setIsPublic(true)}
                          className={`flex-1 cursor-pointer rounded-sm py-1.5 text-xs font-medium ${
                            isPublic ? 'bg-[#7564D8] text-[#F1EBDD]' : 'text-[#F1EBDD]/60'
                          }`}
                        >
                          Công khai
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPublic(false)}
                          className={`flex-1 cursor-pointer rounded-sm py-1.5 text-xs font-medium ${
                            !isPublic ? 'bg-[#7564D8] text-[#F1EBDD]' : 'text-[#F1EBDD]/60'
                          }`}
                        >
                          Riêng tư
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="discussion-duration-input" className="text-sm font-medium text-[#D9B66F]">
                        Thời gian bàn luận (giây)
                      </label>
                      <span className="font-mono text-xs text-[#F1EBDD]/75 tabular-nums">
                        {discussionDuration}s
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {[30, 45, 60, 75, 90, 120, 180].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setDiscussionDuration(sec);
                          }}
                          className={`cursor-pointer rounded-sm border px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                            discussionDuration === sec
                              ? 'border-[#D9B66F] bg-[#7564D8]/30 text-[#F1EBDD]'
                              : 'border-[#F1EBDD]/15 bg-[#0E1119] text-[#F1EBDD]/65 hover:border-[#D9B66F]/50'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                      <input
                        id="discussion-duration-input"
                        type="number"
                        min={20}
                        max={300}
                        value={discussionDuration}
                        onChange={(e) => setDiscussionDuration(Number(e.target.value))}
                        className="ml-auto w-20 rounded-sm border border-[#D9B66F]/35 bg-[#0E1119] px-2.5 py-1.5 text-center font-mono text-xs tabular-nums text-[#F1EBDD] focus:border-[#7564D8] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {mode === 'join' && (
                <div>
                  <label htmlFor="room-code-input" className="block text-sm font-medium text-[#D9B66F]">
                    Mã phòng
                  </label>
                  <input
                    id="room-code-input"
                    type="text"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 8))}
                    placeholder="Ví dụ: A7K9P2"
                    className="mt-1.5 w-full rounded-sm border border-[#D9B66F]/35 bg-[#0E1119] px-4 py-3 font-mono text-lg tracking-[0.22em] text-[#F1EBDD] placeholder:text-[#F1EBDD]/30 focus:border-[#7564D8] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="player-name-input" className="block text-sm font-medium text-[#D9B66F]">
                  Tên nhân vật
                </label>
                <input
                  id="player-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 22))}
                  placeholder="Nhập tên hiển thị trong làng"
                  className="mt-1.5 w-full rounded-sm border border-[#D9B66F]/35 bg-[#0E1119] px-4 py-3 text-base text-[#F1EBDD] placeholder:text-[#F1EBDD]/30 focus:border-[#7564D8] focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-[#D9B66F]">
                  Ảnh đại diện (Avatar)
                </span>
                <AvatarPicker value={avatarId} onChange={setAvatarId} />
              </div>

              {(localError || error) && (
                <p className="rounded-sm border border-[#B83D4B]/60 bg-[#B83D4B]/14 px-3.5 py-2.5 text-sm text-[#F4B4BC]">
                  {localError || error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-sm border border-[#F1EBDD]/20 px-5 py-2.5 text-sm font-medium text-[#F1EBDD]/80 transition-colors hover:bg-[#1F2435]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-sm border border-[#D9B66F]/70 bg-[#7564D8] px-6 py-2.5 text-sm font-semibold text-[#F1EBDD] transition-colors hover:bg-[#8776E8]"
                >
                  {mode === 'create' ? 'Mở phòng' : 'Vào phòng'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
