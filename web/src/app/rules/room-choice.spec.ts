import { describe, expect, it } from 'vitest';
import type { GameStateView, PromptView } from '../core/protocol';
import { roomOptions } from './room-choice';

const game = {
  players: [
    {
      isMe: true,
      commandZone: [
        {
          rules: [
            '<i>(Currently in Cave Entrance)</i>',
            'Cave Entrance &mdash; Scry 1. <i>(Leads to Goblin Lair or Mine Tunnel)</i>',
            'Goblin Lair &mdash; Create a 1/1 red Goblin creature token.',
            'Mine Tunnel &mdash; Create a Treasure token.',
          ],
        },
      ],
    },
  ],
} as unknown as GameStateView;

const prompt = (over: Partial<PromptView> = {}) =>
  ({
    kind: 'GAME_ASK',
    message: 'Choose which room to go to in',
    okButtonText: 'Goblin Lair',
    cancelButtonText: 'Mine Tunnel',
    ...over,
  }) as PromptView;

describe('roomOptions', () => {
  it('looks up each room button in the dungeon text', () => {
    expect(roomOptions(prompt(), game)).toEqual([
      { name: 'Goblin Lair', text: 'Create a 1/1 red Goblin creature token.' },
      { name: 'Mine Tunnel', text: 'Create a Treasure token.' },
    ]);
  });

  it('ignores other questions', () => {
    expect(roomOptions(prompt({ message: 'Pay {1}?' }), game)).toEqual([]);
    expect(roomOptions(null, game)).toEqual([]);
  });
});
