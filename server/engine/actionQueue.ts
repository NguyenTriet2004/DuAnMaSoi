import type { NightActionQueueItem, NightSubStep, RoleId, RoomState } from '../../shared/types.ts';

export const ACTION_PRIORITY: Record<NightSubStep | 'SKIP', number> = {
  CUPID: 10,
  WILD_CHILD: 15,
  DOPPELGANGER: 20,
  MOON_MAIDEN: 25,
  GUARD: 30,
  DEFENDER: 35,
  WEREWOLF: 40,
  ALPHA_WOLF: 45,
  BIG_BAD_WOLF: 50,
  WHITE_WOLF: 55,
  LITTLE_GIRL: 60,
  SERIAL_KILLER: 65,
  PIPER: 70,
  PRIEST: 75,
  WITCH: 80,
  SEER: 85,
  MEDIUM: 90,
  DETECTIVE: 95,
  JAILER: 100,
  SKIP: 999,
};

let seq = 0;

export function enqueueNightAction(
  room: RoomState,
  params: {
    playerId: string;
    roleId: RoleId;
    targetIds: string[];
    actionType: NightSubStep | 'SKIP';
    valid: boolean;
    result?: string;
  }
): NightActionQueueItem {
  seq += 1;
  const item: NightActionQueueItem = {
    actionId: `act_${room.dayNumber}_${seq}_${Math.random().toString(36).slice(2, 6)}`,
    night: room.dayNumber,
    playerId: params.playerId,
    roleId: params.roleId,
    targetIds: [...params.targetIds],
    actionType: params.actionType,
    priority: ACTION_PRIORITY[params.actionType] ?? 500,
    timestamp: Date.now(),
    valid: params.valid,
    result: params.result,
  };
  room.nightActions.queue.push(item);
  room.nightActions.queue.sort((a, b) => a.priority - b.priority || a.timestamp - b.timestamp);
  if (params.valid && params.actionType !== 'SKIP') {
    room.stats.abilitiesUsed += 1;
  }
  return item;
}
