import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PublicRoomListing } from '../../shared/types.ts';

export function PublicRoomsModal({
  open,
  onClose,
  onJoinCode,
}: {
  open: boolean;
  onClose: () => void;
  onJoinCode: (code: string) => void;
}) {
  const [rooms, setRooms] = useState<PublicRoomListing[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRooms = () => {
    setLoading(true);
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.rooms)) setRooms(d.rooms);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open) loadRooms();
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A10]/82 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-sm border border-[#D9B66F]/40 bg-[#141824] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D9B66F]/20 px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-wider text-[#F1EBDD]">
                  Phòng công khai đang chờ
                </h2>
                <p className="text-xs text-[#F1EBDD]/62">Chọn phòng để tham gia ngay cùng người chơi khác</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadRooms}
                  title="Làm mới"
                  className="cursor-pointer rounded-sm border border-[#D9B66F]/30 p-2 text-[#D9B66F] hover:bg-[#1F2435]"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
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

            <div className="gothic-scroll flex-1 overflow-y-auto p-5">
              {!loading && rooms.length === 0 && (
                <p className="py-10 text-center text-sm text-[#F1EBDD]/65">
                  Hiện chưa có phòng công khai nào đang mở. Hãy tạo một phòng mới!
                </p>
              )}
              <div className="space-y-2.5">
                {rooms.map((room) => (
                  <div
                    key={room.roomCode}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#D9B66F]/25 bg-[#0E111A] px-4 py-3"
                  >
                    <div>
                      <p className="font-display text-base font-bold text-[#F1EBDD]">
                        {room.roomName}
                      </p>
                      <p className="text-xs text-[#F1EBDD]/65">
                        Chủ phòng: {room.hostName} · Mã:{' '}
                        <span className="font-mono text-[#D9B66F]">{room.roomCode}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 font-mono text-xs tabular-nums text-[#F1EBDD]/80">
                        <Users className="h-3.5 w-3.5 text-[#7564D8]" />
                        {room.playerCount}/{room.maxPlayers}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJoinCode(room.roomCode);
                        }}
                        className="cursor-pointer rounded-sm border border-[#D9B66F]/70 bg-[#7564D8] px-4 py-1.5 text-xs font-semibold text-[#F1EBDD] hover:bg-[#8776E8]"
                      >
                        Vào phòng
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
