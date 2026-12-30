import { ChevronDown, ChevronUp, ImagePlus, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import { isUploadedAvatar } from '../../shared/avatar.ts';
import { AVATAR_PRESETS } from '../../shared/roles.ts';
import { soundEngine } from '../lib/audio.ts';
import { processAvatarFile } from '../lib/avatarUpload.ts';
import { PlayerAvatarBadge } from './RoleArt.tsx';

export function AvatarPicker({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (nextAvatar: string) => void;
  compact?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);
  const uploaded = isUploadedAvatar(value);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await processAvatarFile(file);
      soundEngine.playClick();
      onChange(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Không thể xử lý ảnh này.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div
        className={`flex items-center gap-3.5 rounded-sm border border-[#D9B66F]/30 bg-[#0E1119]/90 ${
          compact ? 'p-2.5' : 'p-3'
        }`}
      >
        <PlayerAvatarBadge avatarId={value} size={compact ? 48 : 58} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#D9B66F]/60 bg-[#7564D8]/25 px-3 py-1.5 text-xs font-semibold text-[#F1EBDD] transition-colors hover:border-[#D9B66F] hover:bg-[#7564D8]/40 disabled:opacity-50"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#D9B66F]" />
              {uploading ? 'Đang xử lý...' : uploaded ? 'Đổi ảnh khác' : 'Tải ảnh từ máy'}
            </button>
            {uploaded && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onChange('crow');
                }}
                className="flex cursor-pointer items-center gap-1 rounded-sm border border-[#F1EBDD]/20 px-2.5 py-1.5 text-xs text-[#F1EBDD]/70 hover:bg-[#1F2435]"
              >
                <RotateCcw className="h-3 w-3" />
                Gỡ ảnh
              </button>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#F1EBDD]/55">
            Hỗ trợ JPG, PNG, WebP (tối đa 8MB, tự động cắt vuông).
          </p>
        </div>
      </div>

      {uploadError && (
        <p className="rounded-sm border border-[#B83D4B]/50 bg-[#B83D4B]/12 px-2.5 py-1.5 text-xs text-[#F4B4BC]">
          {uploadError}
        </p>
      )}

      <div>
        <button
          type="button"
          onClick={() => setShowPresets((v) => !v)}
          className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#D9B66F]/85 hover:text-[#D9B66F]"
        >
          {showPresets ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {showPresets ? 'Ẩn biểu tượng có sẵn' : 'Hoặc chọn biểu tượng có sẵn'}
        </button>
        {showPresets && (
          <div className="mt-2 grid grid-cols-6 gap-2">
            {AVATAR_PRESETS.map((av) => {
              const active = value === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChange(av.id);
                  }}
                  title={av.label}
                  className={`flex cursor-pointer items-center justify-center rounded-sm border p-1 transition-colors ${
                    active
                      ? 'border-[#D9B66F] bg-[#7564D8]/22'
                      : 'border-transparent bg-[#0E1119]/70 hover:border-[#D9B66F]/40'
                  }`}
                >
                  <PlayerAvatarBadge avatarId={av.id} size={compact ? 30 : 34} />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
