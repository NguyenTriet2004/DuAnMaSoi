import { VILLAGE_DAY_IMG, VILLAGE_NIGHT_IMG } from './RoleArt.tsx';

export function AtmosphericBackground({
  mode = 'night',
  intensity = 'full',
}: {
  mode?: 'night' | 'dawn' | 'blood';
  intensity?: 'full' | 'subtle';
}) {
  const isDawn = mode === 'dawn';
  const isBlood = mode === 'blood';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#10131C]" aria-hidden="true">
      {/* Night artwork layer */}
      <img
        src={VILLAGE_NIGHT_IMG}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1200ms] ${
          isDawn ? 'opacity-0' : intensity === 'subtle' ? 'opacity-35' : 'opacity-82'
        }`}
      />
      {/* Day/Dawn artwork layer */}
      <img
        src={VILLAGE_DAY_IMG}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1200ms] ${
          isDawn ? (intensity === 'subtle' ? 'opacity-32' : 'opacity-72') : 'opacity-0'
        }`}
      />

      {/* Cinematic contrast scrim */}
      <div
        className={`absolute inset-0 transition-colors duration-[1200ms] ${
          isDawn
            ? 'bg-gradient-to-b from-[#161923]/65 via-[#1B1D27]/55 to-[#10131C]/95'
            : isBlood
              ? 'bg-gradient-to-b from-[#231018]/72 via-[#17111B]/68 to-[#10131C]/96'
              : 'bg-gradient-to-b from-[#10131C]/58 via-[#10131C]/42 to-[#10131C]/95'
        }`}
      />

      {/* Pulsing moonlight bloom */}
      {!isDawn && (
        <div
          className="anim-moon-glow absolute -top-24 right-[14%] h-[340px] w-[340px] rounded-full blur-[90px]"
          style={{
            background: isBlood
              ? 'radial-gradient(circle, rgba(184,61,75,0.45), rgba(117,100,216,0.12), transparent 70%)'
              : 'radial-gradient(circle, rgba(169,180,255,0.34), rgba(117,100,216,0.22), transparent 70%)',
          }}
        />
      )}

      {/* Drifting fog layer A */}
      <div
        className="anim-mist-a absolute -bottom-16 -left-[12%] h-[42vh] w-[124%]"
        style={{
          background: isDawn
            ? 'radial-gradient(ellipse at 35% 75%, rgba(217,182,111,0.2), rgba(190,178,158,0.12), transparent 70%)'
            : 'radial-gradient(ellipse at 30% 80%, rgba(117,100,216,0.22), rgba(20,25,42,0.14), transparent 70%)',
        }}
      />

      {/* Drifting fog layer B */}
      <div
        className="anim-mist-b absolute -bottom-8 -right-[10%] h-[36vh] w-[120%]"
        style={{
          background:
            'radial-gradient(ellipse at 70% 70%, rgba(241,235,221,0.09), rgba(16,19,28,0), transparent 68%)',
        }}
      />

      {/* Flickering distant village window glints */}
      {intensity === 'full' && !isDawn && (
        <>
          <span
            className="anim-lantern absolute bottom-[24%] left-[28%] h-2 w-2 rounded-full bg-[#D9B66F] blur-[2px]"
            style={{ animationDelay: '0.4s' }}
          />
          <span
            className="anim-lantern absolute bottom-[20%] left-[44%] h-2.5 w-2.5 rounded-full bg-[#D9B66F] blur-[3px]"
            style={{ animationDelay: '1.6s' }}
          />
          <span
            className="anim-lantern absolute bottom-[26%] right-[31%] h-2 w-2 rounded-full bg-[#D9B66F] blur-[2px]"
            style={{ animationDelay: '2.3s' }}
          />
        </>
      )}

      {/* Fleeting wolf shadow crossing the lower forest edge at night */}
      {intensity === 'full' && !isDawn && (
        <svg
          className="anim-wolf-pass absolute bottom-[10%] left-0 h-20 w-44 text-[#07090E]"
          viewBox="0 0 180 80"
          fill="currentColor"
        >
          <path d="M12 64 L26 42 L34 36 L44 38 L52 30 L58 34 L72 34 L86 38 L108 38 L122 30 L132 24 L138 30 L146 32 L156 38 L146 44 L132 46 L124 62 L116 62 L112 50 L92 50 L86 64 L78 64 L74 52 L56 52 L48 66 L40 66 L40 50 L28 54 L14 66 Z" />
        </svg>
      )}
    </div>
  );
}
