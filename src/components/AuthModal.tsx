import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { UserProfile } from '../../shared/types.ts';
import { AvatarPicker } from './AvatarPicker.tsx';
import { PlayerAvatarBadge } from './RoleArt.tsx';

export function AuthModal({
  open,
  user,
  authToken,
  onClose,
  onAuthenticated,
  onLogout,
}: {
  open: boolean;
  user: UserProfile | null;
  authToken: string | null;
  onClose: () => void;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [avatarId, setAvatarId] = useState(user?.avatarId || 'crow');
  const [editNick, setEditNick] = useState(user?.nickname || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setAvatarId(user.avatarId || 'crow');
      setEditNick(user.nickname || '');
    }
  }, [user, open]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        tab === 'login'
          ? { username, password }
          : { username, password, nickname: nickname || username, avatarId };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Không thể xác thực.');
        return;
      }
      onAuthenticated(data.token, data.user);
      setPassword('');
      onClose();
    } catch {
      setError('Không thể kết nối máy chủ.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!authToken) return;
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ nickname: editNick || user?.nickname, avatarId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Không thể cập nhật hồ sơ.');
        return;
      }
      onAuthenticated(authToken, data.user);
      setNotice('Đã lưu thông tin hồ sơ.');
    } catch {
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A10]/82 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-md rounded-sm border border-[#D9B66F]/40 bg-[#141824] p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="absolute right-4 top-4 cursor-pointer rounded-sm p-2 text-[#F1EBDD]/65 hover:bg-[#1F2435]"
            >
              <X className="h-5 w-5" />
            </button>

            {user ? (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <PlayerAvatarBadge avatarId={user.avatarId} size={58} />
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#F1EBDD]">
                      {user.nickname}
                    </h2>
                    <p className="text-xs text-[#D9B66F]">@{user.username}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2.5 border-y border-[#D9B66F]/20 py-4 text-center">
                  <div>
                    <p className="font-mono text-2xl font-bold tabular-nums text-[#F1EBDD]">
                      {user.stats.played}
                    </p>
                    <p className="text-xs text-[#F1EBDD]/62">Tổng trận</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-bold tabular-nums text-[#D9B66F]">
                      {user.stats.wins}
                    </p>
                    <p className="text-xs text-[#F1EBDD]/62">Chiến thắng</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-bold tabular-nums text-[#B83D4B]">
                      {user.stats.losses}
                    </p>
                    <p className="text-xs text-[#F1EBDD]/62">Thất bại</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F1EBDD]/78">
                  <span className="flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-[#D9B66F]" />
                    Dân: {user.stats.winsByFaction.VILLAGE}
                  </span>
                  <span>Sói: {user.stats.winsByFaction.WOLF}</span>
                  <span>Thứ ba: {user.stats.winsByFaction.SOLO}</span>
                  <span>Cặp đôi: {user.stats.winsByFaction.LOVERS}</span>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    value={editNick || user.nickname}
                    onChange={(e) => setEditNick(e.target.value.slice(0, 22))}
                    placeholder="Tên hiển thị"
                    className="w-full rounded-sm border border-[#D9B66F]/30 bg-[#0E1119] px-3.5 py-2.5 text-sm text-[#F1EBDD]"
                  />
                  <AvatarPicker value={avatarId} onChange={setAvatarId} compact />
                </div>

                {error && <p className="text-xs text-[#F4B4BC]">{error}</p>}
                {notice && <p className="text-xs text-[#D9B66F]">{notice}</p>}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#B83D4B]/45 px-4 py-2 text-xs text-[#F4B4BC] hover:bg-[#B83D4B]/18"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Đăng xuất
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSaveProfile}
                    className="cursor-pointer rounded-sm border border-[#D9B66F] bg-[#7564D8] px-5 py-2 text-xs font-semibold text-[#F1EBDD] hover:bg-[#8776E8]"
                  >
                    Lưu hồ sơ
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F1EBDD]">Tài khoản</h2>
                <p className="mt-1 text-xs text-[#F1EBDD]/68">
                  Đăng nhập để lưu thành tích thắng/thua & hồ sơ xuyên suốt nhiều ván. Bạn vẫn có thể chơi ngay với tư cách Khách.
                </p>

                <div className="mt-4 flex gap-1 rounded-sm bg-[#0D1018] p-1">
                  <button
                    type="button"
                    onClick={() => setTab('login')}
                    className={`flex-1 cursor-pointer rounded-sm py-2 text-xs font-semibold ${
                      tab === 'login' ? 'bg-[#7564D8] text-[#F1EBDD]' : 'text-[#F1EBDD]/65'
                    }`}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('register')}
                    className={`flex-1 cursor-pointer rounded-sm py-2 text-xs font-semibold ${
                      tab === 'register' ? 'bg-[#7564D8] text-[#F1EBDD]' : 'text-[#F1EBDD]/65'
                    }`}
                  >
                    Đăng ký mới
                  </button>
                </div>

                <form onSubmit={handleAuth} className="mt-4 space-y-3.5">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Tên đăng nhập (không dấu, 3-20 ký tự)"
                    className="w-full rounded-sm border border-[#D9B66F]/30 bg-[#0E1119] px-3.5 py-2.5 text-sm text-[#F1EBDD]"
                  />
                  {tab === 'register' && (
                    <input
                      type="text"
                      required
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value.slice(0, 22))}
                      placeholder="Tên hiển thị trong làng"
                      className="w-full rounded-sm border border-[#D9B66F]/30 bg-[#0E1119] px-3.5 py-2.5 text-sm text-[#F1EBDD]"
                    />
                  )}
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                    className="w-full rounded-sm border border-[#D9B66F]/30 bg-[#0E1119] px-3.5 py-2.5 text-sm text-[#F1EBDD]"
                  />
                  {tab === 'register' && (
                    <div className="pt-1">
                      <span className="mb-1.5 block text-xs font-medium text-[#D9B66F]">
                        Ảnh đại diện (Avatar)
                      </span>
                      <AvatarPicker value={avatarId} onChange={setAvatarId} compact />
                    </div>
                  )}

                  {error && <p className="text-xs text-[#F4B4BC]">{error}</p>}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full cursor-pointer rounded-sm border border-[#D9B66F]/80 bg-[#7564D8] py-2.5 text-sm font-semibold text-[#F1EBDD] hover:bg-[#8776E8]"
                  >
                    {busy ? 'Đang xử lý...' : tab === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
