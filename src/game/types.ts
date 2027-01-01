export type SpeakerId = 'helmut' | 'karina';

export type HelmutExpression =
  | 'neutral'
  | 'determined'
  | 'sleepy'
  | 'shocked'
  | 'annoyed'
  | 'happy'
  | 'excited'
  | 'smirk'
  | 'thinking'
  | 'laptop';

export interface DialogueChoice {
  id: string;
  label: string;
  nextNodeId?: string;
  setFlags?: Record<string, boolean | string>;
  bubbleAfter?: string;
}

export interface DialogueNode {
  id: string;
  speaker: SpeakerId;
  speakerName: string;
  expression?: HelmutExpression;
  text: string;
  choices?: DialogueChoice[];
  nextNodeId?: string;
  setFlags?: Record<string, boolean | string>;
  bubbleAfter?: string;
}

export type DialogueTree = Record<string, DialogueNode>;

export interface InteractableDef {
  id: string;
  label: string;
  promptVerb: string;
  /** Interaction trigger center in logical room coordinates (1280 x 720) */
  x: number;
  y: number;
  radius: number;
  isPrimary?: boolean;
  dialogueStartNodeId?: string;
  action?: 'open_computer' | 'dialogue';
}

export interface SaveState {
  version: number;
  playerX: number;
  playerY: number;
  flags: Record<string, boolean | string>;
  inspectedIds: string[];
  messagesHistory: ChatMessage[];
  prologueDone: boolean;
  muted: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'karina' | 'helmut';
  text: string;
  time: string;
}
