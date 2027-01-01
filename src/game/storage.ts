import type { ChatMessage, SaveState } from './types';

const STORAGE_KEY = 'for_helmut_game_v1';
const SAVE_VERSION = 13;

const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'karina',
    text: "happy new year! i have something for you. check out this link, but make sure to open it on your computer (it won't work on your phone)\nhttps://forplanneronly-svg.github.io/digital-card/",
    time: '',
  },
  {
    id: 'm2',
    sender: 'helmut',
    text: 'Hahaha youre sweet',
    time: '',
  },
  {
    id: 'm3',
    sender: 'helmut',
    text: 'Okay i will right now',
    time: '',
  },
];

export const DEFAULT_SAVE_STATE: SaveState = {
  version: SAVE_VERSION,
  playerX: 590,
  playerY: 635,
  flags: {},
  inspectedIds: [],
  messagesHistory: DEFAULT_MESSAGES,
  prologueDone: false,
  muted: false,
};

export function loadSave(): SaveState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (!parsed || typeof parsed !== 'object') return null;

    const validIds = new Set(['computer', 'wardrobe', 'door', 'plushie', 'pc_case', 'ottoman']);
    const cleanInspected = Array.isArray(parsed.inspectedIds)
      ? parsed.inspectedIds.filter((id) => validIds.has(id))
      : [];

    const needsMessageRefresh =
      !parsed.version ||
      parsed.version < SAVE_VERSION ||
      !Array.isArray(parsed.messagesHistory) ||
      parsed.messagesHistory.length === 0 ||
      /[а-яА-Я]/.test(parsed.messagesHistory[0]?.text || '');

    return {
      ...DEFAULT_SAVE_STATE,
      ...parsed,
      version: SAVE_VERSION,
      flags: parsed.flags && typeof parsed.flags === 'object' ? parsed.flags : {},
      inspectedIds: cleanInspected,
      messagesHistory: needsMessageRefresh
        ? DEFAULT_MESSAGES
        : (parsed.messagesHistory as ChatMessage[]),
    };
  } catch {
    return null;
  }
}

export function writeSave(state: SaveState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}
