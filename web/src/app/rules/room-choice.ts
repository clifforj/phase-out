import type { GameStateView, PromptView } from '../core/protocol';
import { stripTags } from './text-format';

export interface RoomOption {
  name: string;
  text: string;
}

const ROOM_PROMPT = /^choose which room to go to/i;

/**
 * The engine's "which room to go to" question only carries the two room names (as the button
 * labels). The dungeon in the player's command zone lists every room with its effect, so look the
 * text up there: "Name — Effect (Leads to …)".
 */
export function roomOptions(
  prompt: PromptView | null | undefined,
  game: GameStateView | null | undefined,
): RoomOption[] {
  if (
    prompt?.kind !== 'GAME_ASK' ||
    !ROOM_PROMPT.test(stripTags(prompt.message ?? ''))
  )
    return [];
  const me = game?.players.find((player) => player.isMe);
  if (!me) return [];
  const rules = me.commandZone
    .flatMap((entry) => entry.rules)
    .map((rule) => stripTags(rule));

  const options: RoomOption[] = [];
  for (const label of [prompt.okButtonText, prompt.cancelButtonText]) {
    const name = stripTags(label ?? '').trim();
    if (!name) continue;
    const line = rules.find((rule) => rule.trim().startsWith(`${name} —`));
    const text = line
      ? line
          .trim()
          .slice(name.length)
          .replace(/^\s*—\s*/, '')
      : '';
    options.push({ name, text });
  }
  return options.some((option) => option.text) ? options : [];
}
