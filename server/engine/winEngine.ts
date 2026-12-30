import { ROLE_DEFINITIONS } from '../../shared/roles.ts';
import type { MatchWinner, PlayerState, RoomState } from '../../shared/types.ts';

function countsAsWolf(p: PlayerState): boolean {
  if (!p.role) return false;
  return ROLE_DEFINITIONS[p.role].countsAsWolfForWin;
}

/**
 * Deterministic Win Condition Engine (Strict Priority Order):
 * 1. Tanner lynched (day vote)
 * 2. Piper enchanted every other living player
 * 3. Mixed-faction Lovers are the final 2 survivors
 * 4. Serial Killer is the sole survivor (or last living opposing force)
 * 5. White Wolf is the sole survivor
 * 6. Village wins when 0 fang wolves AND 0 serial killers remain alive
 * 7. Wolves win when living fang wolves >= living non-wolves (respecting Lone Wolf condition for individual winner list)
 */
export function evaluateWinCondition(
  room: RoomState,
  tannerLynchedWinner?: PlayerState | null
): MatchWinner | null {
  if (tannerLynchedWinner) {
    return {
      faction: 'SOLO',
      title: 'Chán đời chiến thắng',
      reason: `${tannerLynchedWinner.name} đã đạt được ước nguyện bị dân làng treo cổ!`,
      winnerIds: [tannerLynchedWinner.id],
    };
  }

  const alive = room.players.filter((p) => p.alive);

  // 2. Piper victory
  const livingPiper = alive.find((p) => p.role === 'piper');
  if (livingPiper && alive.length > 1) {
    const others = alive.filter((p) => p.id !== livingPiper.id);
    if (others.every((p) => p.enchantedByPiper)) {
      return {
        faction: 'SOLO',
        title: 'Người thổi sáo chiến thắng',
        reason: `Tiếng sáo ma mị của ${livingPiper.name} đã thôi miên toàn bộ những người còn sống!`,
        winnerIds: [livingPiper.id],
      };
    }
  }

  // 3. Mixed Lovers victory
  if (alive.length === 2 && alive[0].loverId === alive[1].id && alive[1].loverId === alive[0].id) {
    const aWolf = countsAsWolf(alive[0]);
    const bWolf = countsAsWolf(alive[1]);
    const aSolo = alive[0].role === 'serial_killer' || alive[0].role === 'piper';
    const bSolo = alive[1].role === 'serial_killer' || alive[1].role === 'piper';
    if (aWolf !== bWolf || aSolo !== bSolo) {
      return {
        faction: 'LOVERS',
        title: 'Cặp đôi chiến thắng',
        reason: `${alive[0].name} và ${alive[1].name} đã vượt qua mọi ranh giới phe phái để sống sót bên nhau.`,
        winnerIds: [alive[0].id, alive[1].id],
      };
    }
  }

  // 4. Serial Killer sole survivor
  if (alive.length === 1 && alive[0].role === 'serial_killer') {
    return {
      faction: 'SOLO',
      title: 'Sát nhân hàng loạt chiến thắng',
      reason: `${alive[0].name} đã hạ gục cả dân làng lẫn đàn Sói để đứng vững một mình.`,
      winnerIds: [alive[0].id],
    };
  }

  // 5. White Wolf sole survivor
  if (alive.length === 1 && alive[0].role === 'white_wolf') {
    return {
      faction: 'SOLO',
      title: 'Sói trắng độc chiếm',
      reason: `${alive[0].name} đã phản bội cả bầy Sói lẫn dân làng để trở thành kẻ sống sót duy nhất.`,
      winnerIds: [alive[0].id],
    };
  }

  const livingFangWolves = alive.filter((p) => countsAsWolf(p));
  const livingKillers = alive.filter((p) => p.role === 'serial_killer');
  const livingOthers = alive.filter((p) => !countsAsWolf(p));

  // 6. Village wins (no fang wolves AND no serial killer alive)
  if (livingFangWolves.length === 0 && livingKillers.length === 0) {
    return {
      faction: 'VILLAGE',
      title: 'Phe Dân làng chiến thắng',
      reason: 'Ngôi làng đã quét sạch bóng tối và tiêu diệt toàn bộ mối đe dọa.',
      winnerIds: room.players
        .filter((p) => {
          if (!p.role) return false;
          const f = ROLE_DEFINITIONS[p.role].faction;
          return f === 'VILLAGE' || p.role === 'doppelganger' && p.originalRole === 'doppelganger';
        })
        .map((p) => p.id),
    };
  }

  // 7. Wolves win (must outnumber/equal others and Serial Killer must be eliminated)
  if (livingFangWolves.length >= livingOthers.length && livingKillers.length === 0 && livingFangWolves.length > 0) {
    if (livingFangWolves.length === 1 && livingFangWolves[0].role === 'white_wolf' && livingOthers.length === 0) {
      return {
        faction: 'SOLO',
        title: 'Sói trắng độc chiếm',
        reason: `${livingFangWolves[0].name} là kẻ duy nhất còn sống.`,
        winnerIds: [livingFangWolves[0].id],
      };
    }

    const livingWolfIds = livingFangWolves.map((w) => w.id);
    const loneWolfAlive = livingFangWolves.find((w) => w.role === 'lone_wolf');
    const wolfTeamWinners = room.players
      .filter((p) => {
        if (!p.role) return false;
        if (p.role === 'lone_wolf') {
          return Boolean(loneWolfAlive && livingWolfIds.length === 1);
        }
        return ROLE_DEFINITIONS[p.role].faction === 'WOLF' || p.role === 'white_wolf';
      })
      .map((p) => p.id);

    return {
      faction: 'WOLF',
      title: 'Phe Ma sói chiến thắng',
      reason: 'Số lượng Ma sói đã áp đảo ngôi làng. Bóng đêm vĩnh viễn nuốt chửng mọi tia hy vọng.',
      winnerIds: wolfTeamWinners,
    };
  }

  return null;
}
