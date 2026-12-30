import { ROLE_DEFINITIONS, ROLE_IDS } from '../../shared/roles.ts';
import type { RoleId } from '../../shared/types.ts';

export interface AssetEntry {
  key: string;
  label: string;
  kind: 'painted_jpg' | 'vector_svg';
  pathOrRenderer: string;
  status: 'ready' | 'upgradeable';
  note?: string;
}

export const PAINTED_ROLE_KEYS: Record<RoleId, string> = {
  // Village (14)
  villager: '/src/assets/images/role_villager_art_1798619462334.jpg',
  seer: '/src/assets/images/role_seer_art_1798618236182.jpg',
  guard: '/src/assets/images/role_guard_art_1798618238280.jpg',
  witch: '/src/assets/images/role_witch_art_1798618237692.jpg',
  hunter: '/src/assets/images/role_hunter_art_1798619463503.jpg',
  cupid: '/src/assets/images/role_cupid_art_1798619465476.jpg',
  elder: '/src/assets/images/role_elder_art_1798619464206.jpg',
  little_girl: '/src/assets/images/role_little_girl_art_1798619463848.jpg',
  defender: '/src/assets/images/role_defender_art_1798619488229.jpg',
  priest: '/src/assets/images/role_priest_art_1798619487474.jpg',
  medium: '/src/assets/images/role_medium_art_1798619488205.jpg',
  detective: '/src/assets/images/role_detective_art_1798619488079.jpg',
  moon_maiden: '/src/assets/images/role_moon_maiden.jpg',
  jailer: '/src/assets/images/role_jailer.jpg',
  // Werewolf (7)
  werewolf: '/src/assets/images/role_werewolf_art_1798618235922.jpg',
  alpha_wolf: '/src/assets/images/role_alpha_wolf_art_1798619504417.jpg',
  white_wolf: '/src/assets/images/role_white_wolf_art_1798619505357.jpg',
  wolf_cub: '/src/assets/images/role_wolf_cub_art_1798619506968.jpg',
  big_bad_wolf: '/src/assets/images/role_big_bad_wolf_art_1798619506320.jpg',
  cursed_wolf: '/src/assets/images/role_cursed_wolf_art_1798619508914.jpg',
  lone_wolf: '/src/assets/images/role_lone_wolf_art_1798619507301.jpg',
  // Third-party (5)
  tanner: '/src/assets/images/role_tanner_art_1798619529875.jpg',
  serial_killer: '/src/assets/images/role_serial_killer_art_1798619530079.jpg',
  piper: '/src/assets/images/role_piper_art_1798619532905.jpg',
  wild_child: '/src/assets/images/role_wild_child_art_1798619533366.jpg',
  doppelganger: '/src/assets/images/role_doppelganger_art_1798619531548.jpg',
};

export const ASSET_MANIFEST: AssetEntry[] = [
  {
    key: 'village_night',
    label: 'Bối cảnh ngôi làng ban đêm',
    kind: 'painted_jpg',
    pathOrRenderer: '/src/assets/images/village_night_hero_1798618235551.jpg',
    status: 'ready',
  },
  {
    key: 'village_day',
    label: 'Bối cảnh ngôi làng bình minh',
    kind: 'painted_jpg',
    pathOrRenderer: '/src/assets/images/village_day_backdrop_1798618235947.jpg',
    status: 'ready',
  },
  ...ROLE_IDS.map((roleId) => ({
    key: `role_${roleId}`,
    label: `${ROLE_DEFINITIONS[roleId].name} (${ROLE_DEFINITIONS[roleId].englishName})`,
    kind: PAINTED_ROLE_KEYS[roleId].endsWith('.svg') ? 'vector_svg' as const : 'painted_jpg' as const,
    pathOrRenderer: PAINTED_ROLE_KEYS[roleId],
    status: 'ready' as const,
  })),
  {
    key: 'game_master_crest',
    label: 'Chân dung Quản trò',
    kind: 'painted_jpg',
    pathOrRenderer: '/src/assets/images/game_master_portrait_1798620669057.jpg',
    status: 'ready',
  },
  {
    key: 'discussion_table_arena',
    label: 'Bàn thảo luận Gothic',
    kind: 'painted_jpg',
    pathOrRenderer: '/src/assets/images/discussion_table_arena_1798620666373.jpg',
    status: 'ready',
  },
];
