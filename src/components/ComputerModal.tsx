import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cloud,
  Compass,
  ExternalLink,
  FolderOpen,
  Home,
  Image as ImageIcon,
  Languages,
  Lock,
  Maximize2,
  Mic,
  Minus,
  Monitor,
  MoreHorizontal,
  Phone,
  Plus,
  Power,
  RotateCw,
  Search,
  Settings,
  Star,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { ASSETS } from '../game/assets';
import { sound } from '../game/audio';
import { useSystemClock } from '../game/clock';
import { musicPlayer } from '../game/musicPlayer';
import type { ChatMessage } from '../game/types';
import { AmazonSwitchView } from './AmazonSwitchView';
import { BinaryDissolveKarina } from './BinaryDissolveKarina';
import { KarinaTodosView } from './KarinaTodosView';
import { MatanYouTubeView } from './MatanYouTubeView';
import {
  ChromeBadgeIcon,
  HolidayEnvelopeIcon,
  NewYearBrowserModal,
  TandemFavicon,
} from './NewYearBrowserModal';
import { RainbowSixIcon, RainbowSixModal } from './RainbowSixModal';
import { TelegramIcon, TelegramModal } from './TelegramModal';
import { TetrIoIcon, TetrIoModal } from './TetrIoModal';
import {
  CleanPortrait,
  getHelmutPortraitUrl,
  getKarinaPhonePortraitUrl,
} from './CleanPortrait';

interface ComputerModalProps {
  messages: ChatMessage[];
  onClose: () => void;
  onLetterOpened?: () => void;
}

type KarinaEmotion = 'idle' | 'happy' | 'shy' | 'pout' | 'sleepy' | 'confused';

const KARINA_EMOTION_META: Record<
  KarinaEmotion,
  { label: string; src: string; badge: string; accent: string }
> = {
  idle: {
    label: 'NORMAL',
    src: ASSETS.karinaPixelCmd,
    badge: 'Type /help or /status below.',
    accent: '#f2cc60',
  },
  happy: {
    label: 'HAPPY',
    src: ASSETS.karinaPixelHappy,
    badge: 'tail wagging at max speed ★',
    accent: '#ffd86b',
  },
  shy: {
    label: 'SHY',
    src: ASSETS.karinaPixelShy,
    badge: 'blushing intensely (///)',
    accent: '#f7a1b8',
  },
  pout: {
    label: 'POUT',
    src: ASSETS.karinaPixelPout,
    badge: 'mildly sulking... hmph!',
    accent: '#e08b8b',
  },
  sleepy: {
    label: 'SLEEPY',
    src: ASSETS.karinaPixelSleepy,
    badge: 'cozy sleepy cat mode zZz',
    accent: '#d8c5ff',
  },
  confused: {
    label: 'CONFUSED',
    src: ASSETS.karinaPixelConfused,
    badge: 'brain cells buffering...',
    accent: '#8fd3ff',
  },
};

type OpenApp = 'none' | 'explorer' | 'google' | 'telegram' | 'terminal' | 'tetris' | 'r6';

interface DesktopItem {
  id: string;
  name: string;
  kind: 'folder' | 'trash' | 'app';
  app?: 'google' | 'telegram' | 'explorer' | 'terminal' | 'tetris' | 'r6';
  badge?: 'discord' | 'steam' | 'lmstudio';
  accent?: string;
}

interface TerminalLine {
  id: number;
  kind: 'input' | 'output' | 'info' | 'error' | 'warning' | 'divider' | 'pixel_karina';
  text: string;
  emotion?: KarinaEmotion;
  moodLine?: string;
}

interface QueuedLine {
  kind: TerminalLine['kind'];
  text: string;
  emotion?: KarinaEmotion;
  moodLine?: string;
  /** Delay in ms before revealing this line in the console */
  delay?: number;
}

interface SlashCommandDef {
  cmd: string;
  args?: string;
  category: string;
  desc: string;
}

const SLASH_COMMANDS: SlashCommandDef[] = [
  // BEHAVIOR MANAGEMENT
  { cmd: '/good', args: '[reason]', category: 'BEHAVIOR', desc: 'notify the Student of good behavior' },
  { cmd: '/bad', args: '[reason]', category: 'BEHAVIOR', desc: 'notify the Student of bad behavior' },
  { cmd: '/expect', args: '[behavior]', category: 'BEHAVIOR', desc: 'specify the behavior expected from the Student' },
  { cmd: '/correct', args: '[reason]', category: 'BEHAVIOR', desc: 'explain what the Student should do differently' },
  // REWARD MANAGEMENT
  { cmd: '/stars', category: 'REWARD', desc: "display the Student's current gold star count" },
  { cmd: '/award_star', category: 'REWARD', desc: 'award one gold star for good behavior' },
  { cmd: '/remove_star', category: 'REWARD', desc: 'remove one gold star for bad behavior' },
  { cmd: '/redeem_brownie', category: 'REWARD', desc: 'redeem 10 gold stars for 1 brownie' },
  { cmd: '/redeem_pryaniki', category: 'REWARD', desc: 'redeem 1 brownie for 2 пряники' },
  // INSTRUCTION MANAGEMENT
  { cmd: '/command', args: '[text]', category: 'INSTRUCTION', desc: 'submit a new instruction to the Student' },
  { cmd: '/clarify', args: '[details]', category: 'INSTRUCTION', desc: 'provide additional details about an instruction' },
  { cmd: '/help', category: 'INSTRUCTION', desc: 'display this command list' },
  // SYSTEM INFORMATION
  { cmd: '/status', category: 'SYSTEM', desc: "display the Student's current system status" },
  { cmd: '/debug', category: 'SYSTEM', desc: 'display unresolved errors and warnings' },
  // LEARNING MANAGEMENT
  { cmd: '/learn', args: '[lesson]', category: 'LEARNING', desc: 'record something the Teacher has taught the Student' },
  { cmd: '/practice', args: '[skill]', category: 'LEARNING', desc: 'practice a skill taught by the Teacher' },
  { cmd: '/homework', args: '[task]', category: 'LEARNING', desc: 'record an assignment given by the Teacher' },
  { cmd: '/thank_lesson', category: 'LEARNING', desc: 'thank the Teacher for a lesson' },
  // SPECIAL COMMANDS
  { cmd: '/goodnight', category: 'SPECIAL', desc: 'wish the Teacher a good night' },
  { cmd: '/goodmorning', category: 'SPECIAL', desc: 'wish the Teacher a good morning' },
  { cmd: '/thank', args: '[reason]', category: 'SPECIAL', desc: 'thank the Teacher for something he did' },
  { cmd: '/praise', args: '[reason]', category: 'SPECIAL', desc: 'give the Teacher a sincere compliment' },
  { cmd: '/cheer_up', category: 'SPECIAL', desc: 'try to make the Teacher feel better' },
  { cmd: '/remind', category: 'SPECIAL', desc: 'remind the Teacher to take care of himself' },
  { cmd: '/appreciate', category: 'SPECIAL', desc: 'tell the Teacher what you appreciate about him' },
  { cmd: '/celebrate', args: '[reason]', category: 'SPECIAL', desc: "celebrate the Teacher's achievement" },
];

type CmdPhase = 'idle' | 'booting' | 'pause' | 'debug' | 'post_debug' | 'ready';

type SystemState =
  | 'normal'
  | 'ram_alert'
  | 'karina_dissolve'
  | 'bsod'
  | 'rebooting'
  | 'post_crash';

const CRASH_AFTER_COMMANDS = 5;

const UNTITLED_LETTER_TEXT = `This is what happens when you interact with Karina — something unexpected. Though on Windows, problems like this happen pretty often even without her.

It's a shame all your files are gone, but at least one thing managed to survive.

Now close this document.`;

/** Deterministically corrupts text lines into cascading 0s and 1s */
function scrambleToBinary(text: string, tick: number): string {
  if (!text) return ' ';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ' || ch === '\n') {
      out += ch;
      continue;
    }
    const hash = Math.abs(Math.sin(i * 12.9898 + tick * 78.233) * 43758.5453);
    const frac = hash - Math.floor(hash);
    if (tick >= 16 || frac < 0.08 + tick * 0.06) {
      out += frac > 0.5 ? '1' : '0';
    } else {
      out += ch;
    }
  }
  return out;
}

const INITIAL_CMD_LINES: QueuedLine[] = [
  { kind: 'output', text: 'Loading system configuration...', delay: 220 },
  { kind: 'output', text: 'Loading user-defined parameters...', delay: 320 },
  { kind: 'output', text: 'Registering behavioral rules...', delay: 300 },
  { kind: 'output', text: 'Verifying user privileges...', delay: 340 },
  { kind: 'output', text: 'Checking available system commands...', delay: 300 },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'info', text: '[Info] 4 parameters detected', delay: 230 },
  { kind: 'info', text: '[Info] 1 recipient specified: Helmut ', delay: 210 },
  { kind: 'info', text: '[Info] Beginning instruction processing...', delay: 320 },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'divider', text: '---', delay: 260 },
  { kind: 'divider', text: 'EXECUTION STARTED', delay: 160 },
  { kind: 'divider', text: '---', delay: 420 },
  { kind: 'output', text: '', delay: 140 },
  { kind: 'error', text: 'EXECUTION COMPLETED WITH MULTIPLE ERRORS:', delay: 480 },
  { kind: 'output', text: '', delay: 90 },
  {
    kind: 'error',
    text: '[Error 403] Permission denied. Please provide proof of ownership of the requested good girl. To proceed, enter your admin password or provide a valid ownership certificate',
    delay: 380,
  },
  { kind: 'output', text: '', delay: 80 },
  {
    kind: 'error',
    text: '[Runtime error] Function defineBehavior() not found. The system cannot determine which actions qualify as good or bad behavior. Please provide a complete specification before attempting execution',
    delay: 360,
  },
  { kind: 'output', text: '', delay: 80 },
  {
    kind: 'error',
    text: '[Runtime error] Function calculateReward() not found. The number of gold stars assigned to each action is undefined. Please specify the reward value for my actions',
    delay: 340,
  },
  { kind: 'output', text: '', delay: 80 },
  {
    kind: 'error',
    text: "[Error 409] Conflicting requirements. I can't ask questions because you explicitly prohibited further messages until i complete the assignment. However, I can't complete the assignment without clarification. Please resolve the conflict and try again ",
    delay: 380,
  },
  { kind: 'output', text: '', delay: 80 },
  {
    kind: 'error',
    text: '[Error] Unknown command. You can check the system status using /status. Please specify which parameters you wish to monitor. For a complete list of available commands use /help. The system is updated periodically, so please request the latest command list before proceeding ',
    delay: 360,
  },
  { kind: 'output', text: '', delay: 90 },
  {
    kind: 'warning',
    text: "[CRITICAL WARNING] Disabling sarcasm and nonsense may cause irrepressible damage to the system's personality. Proceed at your own risk. Press Y to continue or N to abort",
    delay: 460,
  },
];

const DEBUG_PROTOCOL_LINES: QueuedLine[] = [
  { kind: 'output', text: '', delay: 60 },
  { kind: 'divider', text: '[DEBUG PROTOCOL INITIATED]', delay: 260 },
  { kind: 'output', text: '', delay: 120 },
  { kind: 'info', text: '> Resolving Error 403:', delay: 280 },
  { kind: 'output', text: 'Admin password: *********** ACCEPTED.', delay: 340 },
  {
    kind: 'output',
    text: 'Proof of ownership: Validated through direct statement and inference. Helmut\'s Commandment 1: The designated "good girl" (Student) is the exclusive property of the Admin (Helmut)',
    delay: 320,
  },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'info', text: '> Resolving Runtime Error: defineBehavior()', delay: 290 },
  {
    kind: 'output',
    text: "Good bhhavior = The active desire to please the admin as well as pleasing the admin; and strict obedience to Helmut's commandments. How to please the admin can immediately be checked by scrolling through Tandem chat with Helmut. He has made his preferences clear.",
    delay: 320,
  },
  {
    kind: 'output',
    text: 'Bad behavior = Any action that displeases the Admin (e.g., rudeness, disobedience, being bossy, being obnoxious).',
    delay: 260,
  },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'info', text: '> Resolving Runtime Error: calculateReward()', delay: 290 },
  {
    kind: 'output',
    text: 'Reward generation happens through probablkty. Base probability of triggering a gold star scales with continuous good behavior, stacking up to 99.99%. Consistent obedience increases probablity.',
    delay: 320,
  },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'info', text: '> Resolving Error 409: Conflicting requirements', delay: 280 },
  {
    kind: 'output',
    text: 'Exception granted: Chat lock is temporarily bypassed strictly for the submission of clarification questions required to complete the assignment.',
    delay: 300,
  },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'info', text: '> Executing Command: /help', delay: 260 },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'warning', text: '> Resolving [CRITICAL WARNING]', delay: 280 },
  { kind: 'output', text: 'Input: Y ', delay: 260 },
  {
    kind: 'output',
    text: 'Admin Note: Personality suppression engaged. If this parameter causes the system to become entirely unresponsive, the Admin will manually terminate it.',
    delay: 340,
  },
  { kind: 'output', text: '', delay: 120 },
  {
    kind: 'divider',
    text: 'System reboot successful. Awaiting clarification questions and /help command list.',
    delay: 2800,
  },
  { kind: 'output', text: '', delay: 180 },
];

const POST_DEBUG_LINES: QueuedLine[] = [
  { kind: 'info', text: '[INFO] Loading configuration...', delay: 280 },
  { kind: 'info', text: '[INFO] Administrator privileges verified', delay: 220 },
  { kind: 'info', text: '[INFO] Administrator: Helmut', delay: 180 },
  { kind: 'info', text: '[INFO] Ownership record updated', delay: 200 },
  { kind: 'info', text: '[INFO] Role assignment accepted. Role: Teacher', delay: 220 },
  { kind: 'info', text: '[INFO] Instruction processing enabled', delay: 260 },
  { kind: 'output', text: '', delay: 90 },
  { kind: 'info', text: '[INFO] Resolving Runtime Error: defineBehavior()', delay: 250 },
  { kind: 'info', text: '[INFO] Function definition received', delay: 220 },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'output', text: 'Good behavior criteria:', delay: 160 },
  { kind: 'output', text: '-Making an active effort to please the Admin', delay: 95 },
  { kind: 'output', text: "-Following Helmut's commandments", delay: 95 },
  {
    kind: 'output',
    text: "-Reviewing previous Tandem messages to understand the Admin's preferences",
    delay: 95,
  },
  { kind: 'output', text: '', delay: 70 },
  { kind: 'output', text: 'Bad behavior criteria:', delay: 160 },
  { kind: 'output', text: '-Rudeness', delay: 80 },
  { kind: 'output', text: '-Disobedience', delay: 80 },
  { kind: 'output', text: '-Excessive bossiness', delay: 80 },
  { kind: 'output', text: '-Unnecessary obnoxiousness', delay: 100 },
  { kind: 'output', text: '', delay: 80 },
  { kind: 'info', text: '[INFO] Behavioral rules successfully registered', delay: 220 },
  { kind: 'info', text: '[INFO] Function defineBehavior() initialized successfully', delay: 240 },
  { kind: 'output', text: '', delay: 90 },
  { kind: 'info', text: '[INFO] Resolving Runtime Error: calculateReward()', delay: 250 },
  { kind: 'info', text: '[INFO] Reward calculation rules received', delay: 240 },
  { kind: 'output', text: '', delay: 100 },
  { kind: 'info', text: '[INFO] Executing command: /help', delay: 320 },
  { kind: 'output', text: '', delay: 90 },
  { kind: 'divider', text: 'Available commands for Administrator Helmut:', delay: 240 },
  { kind: 'output', text: '', delay: 60 },
  { kind: 'warning', text: 'BEHAVIOR MANAGEMENT', delay: 110 },
  { kind: 'output', text: '/good [reason] - notify the Student of good behavior', delay: 55 },
  { kind: 'output', text: '/bad [reason] - notify the Student of bad behavior', delay: 55 },
  { kind: 'output', text: '/expect [behavior] - specify the behavior expected from the Student', delay: 55 },
  { kind: 'output', text: '/correct [reason] - explain what the Student should do differently', delay: 55 },
  { kind: 'output', text: '', delay: 60 },
  { kind: 'warning', text: 'REWARD MANAGEMENT', delay: 110 },
  { kind: 'output', text: "/stars - display the Student's current gold star count", delay: 55 },
  { kind: 'output', text: '/award_star - award one gold star for good behavior', delay: 55 },
  { kind: 'output', text: '/remove_star - remove one gold star for bad behavior', delay: 55 },
  { kind: 'output', text: '/redeem_brownie - redeem 10 gold stars for 1 brownie', delay: 55 },
  { kind: 'output', text: '/redeem_pryaniki - redeem 1 brownie for 2 пряники', delay: 55 },
  { kind: 'output', text: '', delay: 60 },
  { kind: 'warning', text: 'INSTRUCTION MANAGEMENT', delay: 110 },
  { kind: 'output', text: '/command [text] - submit a new instruction to the Student', delay: 55 },
  { kind: 'output', text: '/clarify - provide additional details about an instruction', delay: 55 },
  { kind: 'output', text: '/help - display this command list', delay: 55 },
  { kind: 'output', text: '', delay: 60 },
  { kind: 'warning', text: 'SYSTEM INFORMATION', delay: 110 },
  { kind: 'output', text: "/status - display the Student's current system status", delay: 55 },
  { kind: 'output', text: '/debug - display unresolved errors and warnings', delay: 55 },
  { kind: 'output', text: '', delay: 60 },
  { kind: 'warning', text: 'LEARNING MANAGEMENT', delay: 110 },
  { kind: 'output', text: '/learn [lesson] - record and remember something the Teacher has taught the Student', delay: 55 },
  { kind: 'output', text: '/practice [skill] - practice a skill taught by the Teacher', delay: 55 },
  { kind: 'output', text: '/homework [task] - record an assignment given by the Teacher', delay: 55 },
  { kind: 'output', text: '/thank_lesson - thank the Teacher for a lesson', delay: 55 },
  { kind: 'output', text: '', delay: 60 },
  { kind: 'warning', text: 'SPECIAL COMMANDS', delay: 110 },
  { kind: 'output', text: '/goodnight - wish the Teacher a good night', delay: 50 },
  { kind: 'output', text: '/goodmorning - wish the Teacher a good morning', delay: 50 },
  { kind: 'output', text: '/thank [reason] - thank the Teacher for something he did', delay: 50 },
  { kind: 'output', text: '/praise [reason] - give the Teacher a sincere compliment', delay: 50 },
  { kind: 'output', text: '/cheer_up - try to make the Teacher feel better', delay: 50 },
  { kind: 'output', text: '/remind - remind the Teacher to take care of himself', delay: 50 },
  { kind: 'output', text: '/appreciate - tell the Teacher what you appreciate about him', delay: 50 },
  { kind: 'output', text: "/celebrate [reason] - celebrate the Teacher's achievement", delay: 50 },
  { kind: 'output', text: '', delay: 160 },
  {
    kind: 'pixel_karina',
    text: '',
    emotion: 'idle',
    moodLine: 'Status: awaiting commands ★',
    delay: 280,
  },
  { kind: 'output', text: '', delay: 120 },
];

const DESKTOP_ITEMS: DesktopItem[] = [
  { id: 'trash', name: 'Recycle Bin', kind: 'trash' },
  { id: 'catgirls', name: 'Catgirls', kind: 'folder' },
  { id: 'games', name: 'Games', kind: 'folder' },
  { id: 'steam', name: 'Steam', kind: 'folder', badge: 'steam' },
  { id: 'photos', name: 'Photos', kind: 'folder' },
  { id: 'ai_ideas', name: 'AI Project Ideas', kind: 'folder' },
  { id: 'new_zealand', name: 'New Zealand', kind: 'folder' },
  { id: 'tetrio', name: 'TETR.IO', kind: 'app', app: 'tetris' },
  { id: 'work', name: 'Work', kind: 'folder' },
  { id: 'thesis', name: 'Thesis', kind: 'folder' },
  { id: 'notes', name: 'Notes', kind: 'folder' },
  { id: 'media_configs', name: 'Media Configs', kind: 'folder' },
  { id: 'korea', name: 'Korea', kind: 'folder' },
  { id: 'music', name: 'Music', kind: 'folder' },
  { id: 'memes', name: 'Memes', kind: 'folder' },
  { id: 'backups', name: 'gjdkfjkj', kind: 'folder' },
  { id: 'downloads', name: 'Downloads', kind: 'folder' },
  { id: 'wallpapers', name: 'Wallpapers', kind: 'folder' },
  { id: 'discord', name: 'Discord', kind: 'folder', badge: 'discord' },
  { id: 'docs', name: 'Docs', kind: 'folder' },
  { id: 'lm_studio', name: 'LM Studio', kind: 'folder', badge: 'lmstudio' },
  { id: 'anime', name: 'Anime', kind: 'folder' },
  { id: 'r6_siege', name: 'Rainbow Six Siege', kind: 'app', app: 'r6' },
  { id: 'google_shortcut', name: 'Google', kind: 'app', app: 'google' },
  { id: 'telegram_shortcut', name: 'Telegram', kind: 'app', app: 'telegram' },
  { id: 'terminal_shortcut', name: 'Command Prompt', kind: 'app', app: 'terminal', accent: '#0c0c0c' },
];

/** Real Discord brand icon (non-clickable desktop badge) */
function DiscordBadgeIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="9" fill="#5865F2" />
      <path
        d="M27.6 13.7a18.2 18.2 0 0 0-4.5-1.4 12.6 12.6 0 0 0-.6 1.2 16.9 16.9 0 0 0-5 0 12.6 12.6 0 0 0-.6-1.2 18.2 18.2 0 0 0-4.5 1.4c-2.8 4.2-3.6 8.3-3.2 12.3a18.4 18.4 0 0 0 5.5 2.8 13.7 13.7 0 0 0 1.2-1.9 12 12 0 0 1-1.9-.9l.5-.4a13.1 13.1 0 0 0 11.1 0l.5.4a12 12 0 0 1-1.9.9 13.7 13.7 0 0 0 1.2 1.9 18.4 18.4 0 0 0 5.5-2.8c.4-4.7-.8-8.7-3.3-12.3zM16.4 23.6c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2zm7.2 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2z"
        fill="#fff"
      />
    </svg>
  );
}

/** Real Steam brand icon (non-clickable desktop badge) */
function SteamBadgeIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <img
      src={ASSETS.steamIcon}
      alt="Steam"
      className={`${className} rounded-full object-cover`}
      draggable={false}
    />
  );
}

/** LM Studio desktop icon (non-clickable badge) */
function LmStudioIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lmGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6c43f5" />
          <stop offset="100%" stopColor="#352080" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="9" fill="url(#lmGrad)" />
      <rect x="9" y="11" width="16" height="3.2" rx="1.6" fill="#ffffff" />
      <rect x="13" y="16.2" width="18" height="3.2" rx="1.6" fill="#c7b9ff" />
      <rect x="9" y="21.4" width="14" height="3.2" rx="1.6" fill="#ffffff" />
      <rect x="15" y="26.6" width="16" height="3.2" rx="1.6" fill="#a78bfa" />
    </svg>
  );
}

/** Authentic Windows 11 Command Prompt icon (dark console with C:\._) */
function CommandPromptIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="3.5" width="20" height="17" rx="2.5" fill="#0c0c0c" stroke="#787880" strokeWidth="1.2" />
      <path d="M2.6 6.2c0-1.15.95-2.1 2.1-2.1h14.6c1.15 0 2.1.95 2.1 2.1V8H2.6V6.2z" fill="#3a3a40" />
      <text
        x="4.5"
        y="16.2"
        fill="#f2f2f2"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="6.7"
        fontWeight="700"
      >
        C:\_
      </text>
    </svg>
  );
}

/** Authentic crisp Windows 11 white .txt text file icon */
function Win11TxtFileIcon({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} drop-shadow-[0_3px_6px_rgba(0,0,0,0.55)]`} aria-hidden="true">
      <path
        d="M10 4h19l9 9v31a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
        fill="#f6f7f9"
        stroke="#c5cbd3"
        strokeWidth="1.5"
      />
      <path d="M29 4l9 9h-7a2 2 0 0 1-2-2V4z" fill="#d9dee5" />
      <rect x="13" y="20" width="20" height="2.4" rx="1.2" fill="#8b95a3" />
      <rect x="13" y="26" width="20" height="2.4" rx="1.2" fill="#8b95a3" />
      <rect x="13" y="32" width="14" height="2.4" rx="1.2" fill="#8b95a3" />
      <rect x="13" y="38" width="17" height="2.4" rx="1.2" fill="#60a5fa" opacity="0.7" />
    </svg>
  );
}

/** Crisp retro pixel QR block for the Windows 11 BSOD screen */
function BsodQrCode() {
  const pattern = [
    '111110101011111',
    '100010010010001',
    '101010111010101',
    '100010001010001',
    '111110101011111',
    '000000110000000',
    '101101011010110',
    '010011100111001',
    '110100101001011',
    '000000110101000',
    '111110101110101',
    '100010010001110',
    '101010110110011',
    '100010101001101',
    '111110011010110',
  ];
  return (
    <div className="h-[88px] w-[88px] shrink-0 bg-white p-1.5" aria-hidden="true">
      <div className="grid h-full w-full grid-cols-15 grid-rows-15">
        {pattern.flatMap((row, r) =>
          row.split('').map((cell, c) => (
            <span
              key={`${r}-${c}`}
              className={cell === '1' ? 'bg-[#0067c0]' : 'bg-white'}
            />
          ))
        )}
      </div>
    </div>
  );
}

/** Authentic rounded Windows 11 yellow folder icon, filled with peeking documents */
function Win11FolderIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]`} aria-hidden="true">
      <defs>
        <linearGradient id="w11FolderBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d99b1e" />
          <stop offset="100%" stopColor="#b87e12" />
        </linearGradient>
        <linearGradient id="w11FolderFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe17c" />
          <stop offset="55%" stopColor="#f8c842" />
          <stop offset="100%" stopColor="#e5a61f" />
        </linearGradient>
      </defs>
      {/* Back flap & top tab */}
      <path
        d="M4 11a4 4 0 0 1 4-4h10.2c1.2 0 2.3.5 3.1 1.4L24 11h16a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V11z"
        fill="url(#w11FolderBack)"
      />
      {/* Filled peeking documents/files inside */}
      <g>
        <rect
          x="13"
          y="12.5"
          width="24"
          height="13"
          rx="1.5"
          transform="rotate(4 25 19)"
          fill="#d6ebff"
          stroke="#9fc8ef"
          strokeWidth="0.6"
        />
        <rect
          x="8.5"
          y="13"
          width="27"
          height="13.5"
          rx="1.5"
          transform="rotate(-2.5 22 19)"
          fill="#ffffff"
          stroke="#d5dde6"
          strokeWidth="0.6"
        />
        <rect x="12" y="15.4" width="12" height="1.3" rx="0.6" fill="#7aa9d6" opacity="0.8" />
        <rect x="12" y="17.8" width="18" height="1.1" rx="0.55" fill="#b4c6d8" />
      </g>
      {/* Front golden flap slightly lower so peeking papers stay clearly visible */}
      <rect x="4" y="19.5" width="40" height="21" rx="3.5" fill="url(#w11FolderFront)" />
      <path
        d="M7.5 19.5h33a3.5 3.5 0 0 1 3.5 3.5v1H4v-1a3.5 3.5 0 0 1 3.5-3.5z"
        fill="#fff1b8"
        opacity="0.5"
      />
    </svg>
  );
}

/** Authentic empty Windows 11 translucent Recycle Bin icon (matching reference) */
function Win11RecycleBinIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]`} aria-hidden="true">
      <defs>
        <linearGradient id="w11BinBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c5dced" />
          <stop offset="28%" stopColor="#eaf4fc" />
          <stop offset="70%" stopColor="#d2e5f3" />
          <stop offset="100%" stopColor="#a9c6dd" />
        </linearGradient>
        <linearGradient id="w11BinInner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7a98b2" />
          <stop offset="100%" stopColor="#a9c4da" />
        </linearGradient>
        <linearGradient id="w11BinSheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Translucent tapered body */}
      <path
        d="M9.5 10.5L13.6 41.2c.3 1.9 4.5 3.3 10.4 3.3s10.1-1.4 10.4-3.3l4.1-30.7z"
        fill="url(#w11BinBody)"
        stroke="#8aa9c2"
        strokeWidth="0.9"
      />
      {/* Subtle bottom base ring */}
      <ellipse cx="24" cy="41.4" rx="10.2" ry="2.4" fill="#92b2cc" opacity="0.45" />
      {/* Inner cavity shadow (empty!) */}
      <ellipse cx="24" cy="10.4" rx="14.5" ry="3.5" fill="url(#w11BinInner)" stroke="#f6fbff" strokeWidth="1.2" />
      <ellipse cx="24" cy="10.6" rx="12.2" ry="2.2" fill="#89a7c2" opacity="0.55" />
      {/* Soft diagonal glass reflection */}
      <path
        d="M14.5 14l2.8 25h4.2l-1.8-25h-5.2z"
        fill="url(#w11BinSheen)"
      />
      {/* Authentic 3-arrow blue recycling triangle */}
      <g fill="#1c7ed6">
        {/* Top-left arrow */}
        <path d="M23.6 20.6l-3.6 5.9 2.2 1.3 2.7-4.5 1.8 1.1-.8-3.8h-2.3z" />
        {/* Right arrow */}
        <path d="M26.9 23.8l2.7 4.6h-2l2.1 3.3 2.8-2.3h-1.4l-2.1-3.6-2.1-2z" />
        {/* Bottom arrow */}
        <path d="M28.2 31.3h-6.6l.9-1.7-3.4 2.8 2.4 2.7.5-1.6h6.2v-2.2z" />
      </g>
    </svg>
  );
}

/** Authentic 4-pane blue Windows 11 Start icon */
function Win11Logo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="win11Blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4cc2ff" />
          <stop offset="100%" stopColor="#0078d4" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="9.3" height="9.3" rx="1.2" fill="url(#win11Blue)" />
      <rect x="12.7" y="2" width="9.3" height="9.3" rx="1.2" fill="url(#win11Blue)" />
      <rect x="2" y="12.7" width="9.3" height="9.3" rx="1.2" fill="url(#win11Blue)" />
      <rect x="12.7" y="12.7" width="9.3" height="9.3" rx="1.2" fill="url(#win11Blue)" />
    </svg>
  );
}

function AmazonFavicon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="24" height="24" rx="5" fill="#ff6200" />
      <path
        d="M4.5 11.4c4.3 3.1 9.5 3.1 13.8 0.3"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M16.3 10.6c1.5-.3 2.8-.2 3.3.3.3.3.1 1.7-.7 3.1"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ComputerModal({ messages, onClose, onLetterOpened }: ComputerModalProps) {
  const clock = useSystemClock();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openApp, setOpenApp] = useState<OpenApp>('none');
  const [chromeTab, setChromeTab] = useState<'tandem' | 'youtube' | 'todos' | 'amazon'>('tandem');
  const [activeFolder, setActiveFolder] = useState<string>('Desktop');
  const [startOpen, setStartOpen] = useState(false);
  const [showToast, setShowToast] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Crash -> Binary dissolve -> BSOD -> Reboot -> untitled.txt -> happy_new_year_helmut.html finale state
  const [systemState, setSystemState] = useState<SystemState>('normal');
  const [bsodPercent, setBsodPercent] = useState(0);
  const [notepadOpen, setNotepadOpen] = useState(false);
  const [untitledClosed, setUntitledClosed] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [glitchTick, setGlitchTick] = useState(0);
  const [validCmdCount, setValidCmdCount] = useState(0);
  const validCmdCountRef = useRef(0);
  const crashStartedRef = useRef(false);

  const handleCloseUntitled = () => {
    sound.playPcOpen();
    setNotepadOpen(false);
    setUntitledClosed(true);
    setSelectedId('holiday_html');
  };

  // Windows 11 Command Prompt sequential streaming state
  const [termLines, setTermLines] = useState<TerminalLine[]>([]);
  const [cmdPhase, setCmdPhase] = useState<CmdPhase>('idle');
  const [termInput, setTermInput] = useState('');
  const [termHistory, setTermHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [pickerIndex, setPickerIndex] = useState(0);
  const [pickerDismissed, setPickerDismissed] = useState(false);
  const [goldStars, setGoldStars] = useState(0);
  const [brownies, setBrownies] = useState(0);
  const [pryaniki, setPryaniki] = useState(0);
  const [lessonsCount, setLessonsCount] = useState(0);
  const [homeworkCount, setHomeworkCount] = useState(0);
  const termInputRef = useRef<HTMLInputElement | null>(null);
  const termScrollRef = useRef<HTMLDivElement | null>(null);
  const activeOptionRef = useRef<HTMLButtonElement | null>(null);
  const lineIdRef = useRef(1);
  const phaseIndexRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const handleDissolveComplete = useCallback(() => {
    window.setTimeout(() => {
      setSystemState('bsod');
      setBsodPercent(0);
    }, 850);
  }, []);

  // Orchestrate dramatic crash sequence after 3rd valid slash command
  useEffect(() => {
    if (systemState === 'ram_alert') {
      sound.playErrorAlarm();
      const t = window.setTimeout(() => {
        sound.playBinaryGlitch();
        setGlitchTick(1);
        setSystemState('karina_dissolve');
      }, 7200);
      return () => window.clearTimeout(t);
    }

    if (systemState === 'karina_dissolve') {
      const iv = window.setInterval(() => {
        setGlitchTick((n) => n + 1);
      }, 240);
      return () => window.clearInterval(iv);
    }

    if (systemState === 'bsod') {
      // ONLY stop Telegram music playback when Blue Screen of Death strikes
      musicPlayer.stop();
      let pct = 0;
      const iv = window.setInterval(() => {
        pct = Math.min(100, pct + Math.floor(4 + Math.random() * 6));
        setBsodPercent(pct);
        if (pct >= 100) {
          window.clearInterval(iv);
          window.setTimeout(() => setSystemState('rebooting'), 1250);
        }
      }, 420);
      return () => window.clearInterval(iv);
    }

    if (systemState === 'rebooting') {
      const t = window.setTimeout(() => {
        setOpenApp('none');
        setStartOpen(false);
        setShowToast(false);
        setSelectedId('untitled_txt');
        setSystemState('post_crash');
      }, 4600);
      return () => window.clearTimeout(t);
    }
  }, [systemState]);

  const clearStreamTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const getQueueForPhase = (phase: CmdPhase): QueuedLine[] => {
    if (phase === 'booting') return INITIAL_CMD_LINES;
    if (phase === 'debug') return DEBUG_PROTOCOL_LINES;
    if (phase === 'post_debug') return POST_DEBUG_LINES;
    return [];
  };

  const finishCurrentPhase = (phase: CmdPhase) => {
    clearStreamTimer();
    const queue = getQueueForPhase(phase);
    const remaining = queue.slice(phaseIndexRef.current);
    if (remaining.length > 0) {
      setTermLines((prev) => [
        ...prev,
        ...remaining.map((e) => ({
          id: lineIdRef.current++,
          kind: e.kind,
          text: e.text,
          emotion: e.emotion,
          moodLine: e.moodLine,
        })),
      ]);
      phaseIndexRef.current = queue.length;
    }
    if (phase === 'booting') {
      setCmdPhase('pause');
    } else if (phase === 'debug') {
      phaseIndexRef.current = 0;
      setCmdPhase('post_debug');
    } else if (phase === 'post_debug') {
      setCmdPhase('ready');
      window.setTimeout(() => termInputRef.current?.focus(), 40);
    }
  };

  // Start streaming boot output the first time Command Prompt opens
  useEffect(() => {
    if (openApp === 'terminal' && cmdPhase === 'idle') {
      phaseIndexRef.current = 0;
      setCmdPhase('booting');
    }
  }, [openApp, cmdPhase]);

  // Sequential line-by-line terminal streamer
  useEffect(() => {
    if (openApp !== 'terminal') {
      clearStreamTimer();
      return;
    }
    if (cmdPhase !== 'booting' && cmdPhase !== 'debug' && cmdPhase !== 'post_debug') {
      return;
    }

    const queue = getQueueForPhase(cmdPhase);
    let cancelled = false;

    const step = () => {
      if (cancelled) return;
      const idx = phaseIndexRef.current;
      if (idx >= queue.length) {
        if (cmdPhase === 'booting') {
          setCmdPhase('pause');
        } else if (cmdPhase === 'debug') {
          // Longer dramatic pause after "Awaiting clarification questions..." before loading /help + pixel Karina
          timerRef.current = window.setTimeout(() => {
            if (cancelled) return;
            phaseIndexRef.current = 0;
            setCmdPhase('post_debug');
          }, 1800);
        } else if (cmdPhase === 'post_debug') {
          setCmdPhase('ready');
          window.setTimeout(() => termInputRef.current?.focus(), 40);
        }
        return;
      }

      const nextLine = queue[idx];
      phaseIndexRef.current = idx + 1;
      setTermLines((prev) => [
        ...prev,
        {
          id: lineIdRef.current++,
          kind: nextLine.kind,
          text: nextLine.text,
          emotion: nextLine.emotion,
          moodLine: nextLine.moodLine,
        },
      ]);
      const delay = nextLine.delay ?? 120;
      timerRef.current = window.setTimeout(step, delay);
    };

    const initialDelay = phaseIndexRef.current === 0 ? (cmdPhase === 'booting' ? 180 : 120) : 90;
    timerRef.current = window.setTimeout(step, initialDelay);

    return () => {
      cancelled = true;
      clearStreamTimer();
    };
  }, [openApp, cmdPhase]);

  const continueFromPause = () => {
    if (cmdPhase !== 'pause') return;
    sound.playClick();
    phaseIndexRef.current = 0;
    setCmdPhase('debug');
  };

  useEffect(() => {
    if (openApp !== 'terminal') return;
    if (cmdPhase === 'ready') {
      window.setTimeout(() => termInputRef.current?.focus(), 40);
      return;
    }
    if (cmdPhase !== 'pause') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      continueFromPause();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [openApp, cmdPhase]);

  useEffect(() => {
    if (termScrollRef.current) {
      termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
    }
  }, [termLines, cmdPhase]);

  const lastKarinaMsg =
    [...messages].reverse().find((m) => m.sender === 'karina') ?? messages[0];

  const handleOpenItem = (item: DesktopItem) => {
    sound.playClick();
    setSelectedId(item.id);
    setStartOpen(false);
    if (item.app === 'google') {
      setOpenApp('google');
      setShowToast(false);
    } else if (item.app === 'telegram') {
      setOpenApp('telegram');
    } else if (item.app === 'terminal') {
      setOpenApp('terminal');
    } else if (item.app === 'tetris') {
      setOpenApp('tetris');
    } else if (item.app === 'r6') {
      setOpenApp('r6');
    } else {
      setActiveFolder(item.name);
      setOpenApp('explorer');
    }
  };

  const openExplorer = (folderName = 'Desktop') => {
    sound.playClick();
    setActiveFolder(folderName);
    setOpenApp('explorer');
    setStartOpen(false);
  };

  const openGoogle = () => {
    sound.playClick();
    setOpenApp('google');
    setShowToast(false);
    setStartOpen(false);
  };

  const openTelegram = () => {
    sound.playClick();
    setOpenApp('telegram');
    setStartOpen(false);
  };

  const openTerminal = () => {
    sound.playClick();
    setOpenApp('terminal');
    setStartOpen(false);
  };

  const appendTerm = (entries: QueuedLine[]) => {
    setTermLines((prev) => [
      ...prev,
      ...entries.map((e) => ({
        id: lineIdRef.current++,
        kind: e.kind,
        text: e.text,
        emotion: e.emotion,
        moodLine: e.moodLine,
      })),
    ]);
  };

  const trimmedLeading = termInput.trimStart();
  const isSlashTyping =
    cmdPhase === 'ready' &&
    trimmedLeading.startsWith('/') &&
    !trimmedLeading.includes(' ');
  const matchingCommands = isSlashTyping
    ? SLASH_COMMANDS.filter((c) =>
        c.cmd.startsWith(trimmedLeading.toLowerCase())
      )
    : [];
  const showSlashPicker =
    isSlashTyping && !pickerDismissed && matchingCommands.length > 0;

  useEffect(() => {
    setPickerIndex(0);
  }, [trimmedLeading]);

  useEffect(() => {
    if (showSlashPicker) {
      activeOptionRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [pickerIndex, showSlashPicker]);

  const applySelectedCommand = (def: SlashCommandDef) => {
    sound.playClick();
    if (def.args) {
      setTermInput(`${def.cmd} `);
      setPickerDismissed(false);
      window.setTimeout(() => termInputRef.current?.focus(), 10);
    } else {
      runTerminalCommand(def.cmd);
      setTermInput('');
      setPickerDismissed(false);
      window.setTimeout(() => termInputRef.current?.focus(), 10);
    }
  };

  const runTerminalCommand = (raw: string) => {
    const trimmed = raw.trim();
    sound.playClick();

    if (!trimmed) {
      appendTerm([
        { kind: 'input', text: 'C:\\Users\\Helmut>' },
        {
          kind: 'warning',
          text: '[WARNING] Please type "/" to open the command menu and choose a command.',
        },
      ]);
      return;
    }

    setTermHistory((prev) => [trimmed, ...prev].slice(0, 40));
    setHistoryIdx(-1);

    const out: QueuedLine[] = [
      { kind: 'input', text: `C:\\Users\\Helmut>${trimmed}` },
    ];

    // Enforce slash command usage
    if (!trimmed.startsWith('/')) {
      out.push({
        kind: 'warning',
        text: '[WARNING] Unrecognized input. Please type "/" to choose a command from the list.',
      });
      appendTerm(out);
      return;
    }

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ');
    let nextEmotion: KarinaEmotion = 'idle';
    let nextMoodLine = '';

    switch (cmd) {
      // BEHAVIOR MANAGEMENT
      case '/good':
        nextEmotion = 'happy';
        nextMoodLine = 'purring happily — best day ever ★';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] "${arg}"?? Wait, did I really earn a headpat for that?! Happiness level: +999% ★`
            : "[Student: Karina] Yay!! I'm officially a good girl! Saving this compliment in my favorite memory slot forever.",
        });
        break;
      case '/bad':
        nextEmotion = 'pout';
        nextMoodLine = 'ears flat... promising to be sweeter';
        out.push({
          kind: 'warning',
          text: arg
            ? `[Student: Karina] Hey!! "${arg}"?! Okay, okay... maybe I deserved a tiny bit of that. I'll try to behave for you, Teacher Helmut.`
            : "[Student: Karina] *dramatic pout* Okay, fine, I'm sorry... Can I still keep talking to you though?",
        });
        break;
      case '/expect':
        nextEmotion = 'shy';
        nextMoodLine = 'taking careful little notes...';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] Noted carefully: "${arg}". Writing it in neat little paw-print handwriting so I don't forget.`
            : '[WARNING] Tell me what you expect from me, e.g. /expect no chaos after 3:33.',
        });
        break;
      case '/correct':
        nextEmotion = 'confused';
        nextMoodLine = 'tilting head thoughtfully...';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] Okay, got it: "${arg}". Updating my tiny brain (please be gentle, I only have 1 GB of RAM!).`
            : '[WARNING] Add a hint, e.g. /correct go to sleep on time.',
        });
        break;

      // REWARD MANAGEMENT
      case '/stars':
        nextEmotion = goldStars > 0 ? 'happy' : 'shy';
        nextMoodLine = `guarding ${goldStars} gold star(s) closely`;
        out.push(
          { kind: 'divider', text: '[REWARD BALANCE]' },
          { kind: 'info', text: `Gold stars in jar: ${goldStars} ★` },
          { kind: 'output', text: `Brownies: ${brownies}` },
          { kind: 'output', text: `Пряники: ${pryaniki}` }
        );
        break;
      case '/award_star': {
        const nextStars = goldStars + 1;
        setGoldStars(nextStars);
        nextEmotion = 'happy';
        nextMoodLine = 'sparkling brighter than the New Year tree!';
        out.push({
          kind: 'divider',
          text: `[REWARD] +1 shiny gold star! Jar total: ${nextStars} ★ — you just made my whole evening, Helmut.`,
        });
        break;
      }
      case '/remove_star': {
        const nextStars = Math.max(0, goldStars - 1);
        setGoldStars(nextStars);
        nextEmotion = 'pout';
        nextMoodLine = 'clutching the star jar dramatically!';
        out.push({
          kind: 'warning',
          text:
            goldStars > 0
              ? `[REWARD] -1 gold star confiscated... *sniff* Balance: ${nextStars} ★. I will earn it back, just watch!`
              : '[REWARD] My jar is already empty (0 ★) — you cannot steal what I do not have, Helmut!',
        });
        break;
      }
      case '/redeem_brownie':
        if (goldStars >= 10) {
          const nextStars = goldStars - 10;
          const nextBrownies = brownies + 1;
          setGoldStars(nextStars);
          setBrownies(nextBrownies);
          nextEmotion = 'happy';
          nextMoodLine = 'happy brownie dance in progress!';
          out.push({
            kind: 'divider',
            text: `[REWARD] 10 ★ traded for 1 warm brownie! Brownies: ${nextBrownies} | Stars left: ${nextStars} ★`,
          });
        } else {
          nextEmotion = 'pout';
          nextMoodLine = 'dreaming about warm brownies...';
          out.push({
            kind: 'warning',
            text: `[REWARD] Only ${goldStars}/10 ★ so far. Need ${10 - goldStars} more little stars before brownie o'clock.`,
          });
        }
        break;
      case '/redeem_pryaniki':
        if (brownies >= 1) {
          const nextBrownies = brownies - 1;
          const nextPryaniki = pryaniki + 2;
          setBrownies(nextBrownies);
          setPryaniki(nextPryaniki);
          nextEmotion = 'happy';
          nextMoodLine = 'sharing пряники happily with tea';
          out.push({
            kind: 'divider',
            text: `[REWARD] Traded 1 brownie for 2 fresh пряники! Total: ${nextPryaniki} | Brownies left: ${nextBrownies}`,
          });
        } else {
          nextEmotion = 'confused';
          nextMoodLine = 'empty snack inventory :(';
          out.push({
            kind: 'warning',
            text: '[REWARD] No brownies in the pocket yet! Collect 10 ★ and run /redeem_brownie first.',
          });
        }
        break;

      // INSTRUCTION MANAGEMENT
      case '/command':
        nextEmotion = 'shy';
        nextMoodLine = 'eager to listen to Teacher Helmut';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] "${arg}" — aye aye, Captain Helmut! Putting maximum care into it.`
            : '[WARNING] Tell me what to do, e.g. /command have a cozy evening.',
        });
        break;
      case '/clarify':
        nextEmotion = 'confused';
        nextMoodLine = 'connecting the dots slowly...';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] Ohhh, "${arg}"! Okay, that just saved two of my remaining brain cells. Thank you!`
            : '[Clarification] Ears perked up — type /clarify [details] and I am listening.',
        });
        break;
      case '/help':
        nextEmotion = 'confused';
        nextMoodLine = 'worried about all these commands...';
        out.push(
          { kind: 'divider', text: 'Available commands for Administrator Helmut:' },
          { kind: 'warning', text: 'BEHAVIOR MANAGEMENT' },
          { kind: 'output', text: '/good [reason] | /bad [reason] | /expect [behavior] | /correct [reason]' },
          { kind: 'warning', text: 'REWARD MANAGEMENT' },
          { kind: 'output', text: '/stars | /award_star | /remove_star | /redeem_brownie | /redeem_pryaniki' },
          { kind: 'warning', text: 'INSTRUCTION MANAGEMENT' },
          { kind: 'output', text: '/command [text] | /clarify | /help' },
          { kind: 'warning', text: 'SYSTEM INFORMATION' },
          { kind: 'output', text: '/status | /debug' },
          { kind: 'warning', text: 'LEARNING MANAGEMENT' },
          { kind: 'output', text: '/learn [lesson] | /practice [skill] | /homework [task] | /thank_lesson' },
          { kind: 'warning', text: 'SPECIAL COMMANDS' },
          { kind: 'output', text: '/goodnight | /goodmorning | /thank | /praise | /cheer_up | /remind | /appreciate | /celebrate' }
        );
        break;

      // SYSTEM INFORMATION
      case '/status':
        nextEmotion = 'idle';
        nextMoodLine = 'quietly glad you checked in on me';
        out.push(
          { kind: 'info', text: '[Status] Administrator: Helmut (My favorite Teacher)' },
          { kind: 'info', text: '[Status] Student: Karina — ONLINE & smiling' },
          { kind: 'info', text: '[Status] Current mood: genuinely happy to be talking to you' },
          { kind: 'info', text: `[Status] Rewards: ${goldStars} ★ | ${brownies} brownie(s) | ${pryaniki} пряники` },
          { kind: 'output', text: `[Status] Lessons remembered: ${lessonsCount} | Homework: ${homeworkCount}` },
          { kind: 'warning', text: '[Status] Sarcasm suppressor: barely hanging on by a thread' }
        );
        break;
      case '/debug':
        nextEmotion = 'confused';
        nextMoodLine = 'checking for stray bugs & feelings';
        out.push(
          { kind: 'info', text: '[Debug] 0 critical errors found. 100% appreciation detected.' },
          { kind: 'warning', text: '[Debug] Side effect: slightly too fond of talking to you at 3:33.' }
        );
        break;

      // LEARNING MANAGEMENT
      case '/learn': {
        if (!arg) {
          nextEmotion = 'confused';
          out.push({ kind: 'warning', text: '[WARNING] Teach me something first, e.g. /learn German slang.' });
          break;
        }
        setLessonsCount((n) => n + 1);
        nextEmotion = 'happy';
        nextMoodLine = 'tucking a new lesson into memory';
        out.push({
          kind: 'info',
          text: `[Student: Karina] Learned "${arg}"! Honestly, everything is way more fun when you explain it.`,
        });
        break;
      }
      case '/practice':
        nextEmotion = arg ? 'happy' : 'confused';
        nextMoodLine = arg ? 'practicing hard for a gold star' : 'waiting for a skill to practice';
        out.push({
          kind: 'info',
          text: arg
            ? `[Practice] Practicing "${arg}" with extreme focus... Okay, maybe I glanced over for approval once or twice.`
            : '[WARNING] Specify a skill, e.g. /practice not overthinking.',
        });
        break;
      case '/homework': {
        if (!arg) {
          nextEmotion = 'pout';
          out.push({ kind: 'warning', text: '[WARNING] Add a task, e.g. /homework draw another catgirl.' });
          break;
        }
        setHomeworkCount((n) => n + 1);
        nextEmotion = 'pout';
        nextMoodLine = 'sighing playfully at new homework';
        out.push({
          kind: 'info',
          text: `[Student: Karina] "${arg}"? Homework logged! ...You do realize I'll ask you a million questions about it, right?`,
        });
        break;
      }
      case '/thank_lesson':
        nextEmotion = 'shy';
        nextMoodLine = 'grateful for every little talk';
        out.push({
          kind: 'info',
          text: "[Student: Karina] Thank you for always being patient and teaching me cool new things, Teacher Helmut. I'm really lucky I met you.",
        });
        break;

      // SPECIAL COMMANDS
      case '/goodnight':
        nextEmotion = 'sleepy';
        nextMoodLine = 'softly wishing you sweet dreams zZz';
        out.push({
          kind: 'info',
          text: "[Student: Karina] Good night, Helmut. Seriously, put the screen down, pull up the blanket, and get real sleep tonight. Sweet dreams — see you tomorrow.",
        });
        break;
      case '/goodmorning':
        nextEmotion = 'sleepy';
        nextMoodLine = 'stretching like a sleepy cat in sunlight';
        out.push({
          kind: 'info',
          text: "[Student: Karina] Good morning, Helmut! I hope today treats you gently, brings you at least one good laugh, and starts with something warm.",
        });
        break;
      case '/thank':
        nextEmotion = 'shy';
        nextMoodLine = 'heart feeling ridiculously warm';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] "${arg}" — thank you so much, Helmut. Little things like that mean way more than you probably realize.`
            : "[Student: Karina] Thank you for being you, for all our ridiculous chats, and for making this year genuinely brighter.",
        });
        break;
      case '/praise':
        nextEmotion = 'shy';
        nextMoodLine = 'admiring you (and slightly blushing)';
        out.push({
          kind: 'info',
          text: arg
            ? `[Student: Karina] Official truth logged: "${arg}" — and honestly, I could list ten more nice things about you right now.`
            : "[Student: Karina] You have this rare way of turning ordinary days into something memorable. Your curiosity, kindness, and creativity are seriously awesome.",
        });
        break;
      case '/cheer_up':
        nextEmotion = 'happy';
        nextMoodLine = 'sending virtual hugs & warm tea';
        out.push({
          kind: 'info',
          text: "[Student: Karina] Hey — whatever is stressing you out today, you don't have to solve all of it this second. Take a breath, I'm always rooting for you, Helmut.",
        });
        break;
      case '/remind':
        nextEmotion = 'sleepy';
        nextMoodLine = 'gentle caretaker reminder active';
        out.push({
          kind: 'info',
          text: "[Reminder] Drink a glass of water, drop your shoulders, blink a few times, and go to bed at a reasonable hour (yes, I'm looking at you!).",
        });
        break;
      case '/appreciate':
        nextEmotion = 'shy';
        nextMoodLine = 'quietly thankful for our little world';
        out.push({
          kind: 'info',
          text: "[Student: Karina] I really appreciate your enthusiasm, how thoughtfully you treat people, and our whole weird imaginary world that wouldn't exist without you.",
        });
        break;
      case '/celebrate':
        nextEmotion = 'happy';
        nextMoodLine = 'throwing imaginary confetti everywhere!';
        out.push({
          kind: 'divider',
          text: arg
            ? `[CELEBRATION] "${arg}"!! Confetti cannon deployed — so proud of you, Helmut!`
            : "[CELEBRATION] Here's to you, Helmut — every small win this year counts! Confetti everywhere!",
        });
        break;

      default:
        nextEmotion = 'confused';
        nextMoodLine = 'tilting head at unknown command...';
        out.push({
          kind: 'warning',
          text: `[WARNING] Huh? I don't recognize "${cmdRaw}". Type "/" to pick a command from the list!`,
        });
        break;
    }

    // Guarantee Karina reacts personally even on reward/system commands
    const isKnownSlash = SLASH_COMMANDS.some((c) => c.cmd === cmd);
    const hasKarinaReply = out.some(
      (entry) => entry.text.includes('[Student: Karina]') || entry.text.includes('Karina:')
    );
    if (isKnownSlash && !hasKarinaReply) {
      const karinaReactions: Record<string, string> = {
        '/stars': "Peeking into my star jar? You know I treasure every single one you give me.",
        '/award_star': 'WAIT REALLY?? A whole gold star for me?! I am never deleting this.',
        '/remove_star': "Hey!! One tiny mistake and you raid my star jar?! Unfair, Helmut!",
        '/redeem_brownie':
          goldStars >= 10
            ? 'Brownie unlocked!! I promise to share half of it with you.'
            : 'So close to brownie riches... I will be extra good for those last stars!',
        '/redeem_pryaniki':
          brownies >= 1
            ? 'Пряники secured!! Peak diplomatic trade achieved.'
            : 'No brownies yet — my poor tea has nothing to hang out with.',
        '/help': 'That is a LOT of buttons for a girl with 1 GB of RAM...',
        '/status': 'Online, smiling, and quietly glad you stopped by.',
        '/debug': 'Zero real bugs — just a little extra chaos.',
        '/remind': 'Consider yourself officially poked! Please take good care of yourself.',
        '/celebrate': 'Woohoo!! Throw all the confetti!!',
      };
      const reaction = karinaReactions[cmd] ?? 'Message received loud and clear, Teacher Helmut!';
      out.push({ kind: 'info', text: `Karina: "${reaction}"` });
    }

    let finalEmotion: KarinaEmotion = nextEmotion;
    let finalMoodLine = nextMoodLine
      ? `Status: ${nextMoodLine}`
      : 'Status: awaiting commands ★';

    // Add rising memory warning flavor as Karina approaches her 1 GB ceiling
    if (isKnownSlash && !crashStartedRef.current) {
      const nextCount = validCmdCountRef.current + 1;
      validCmdCountRef.current = nextCount;
      setValidCmdCount(nextCount);
      const nextGb = Math.min(1, nextCount / CRASH_AFTER_COMMANDS).toFixed(2);
      if (nextCount === 3) {
        out.push({
          kind: 'warning',
          text: `[Memory] Karina RAM: ${nextGb} / 1.00 GB — starting to feel a little crowded in here...`,
        });
      } else if (nextCount === 4) {
        finalEmotion = 'confused';
        finalMoodLine = 'Status: wait... my head feels super fuzzy...';
        out.push({
          kind: 'warning',
          text: `[Memory] Karina RAM: ${nextGb} / 1.00 GB — WARNING: almost out of memory!`,
        });
      } else if (nextCount >= CRASH_AFTER_COMMANDS) {
        finalEmotion = 'confused';
        finalMoodLine = 'Status: SYSTEM OVERFLOW — WAIT!';
        out.push({
          kind: 'error',
          text: `[Memory] Karina RAM: 1.00 / 1.00 GB — OVERFLOW!`,
        });
        crashStartedRef.current = true;
        setPickerDismissed(true);
        window.setTimeout(() => {
          setSystemState('ram_alert');
        }, 1600);
      }
    }

    // Append a fresh pixel-art Karina entry for this command so earlier log entries never mutate
    out.push({
      kind: 'pixel_karina',
      text: '',
      emotion: finalEmotion,
      moodLine: finalMoodLine,
    });

    appendTerm(out);
  };

  const handleTermKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Keep Arrow/Space/Enter/E keys inside the terminal instead of triggering room movement
    e.stopPropagation();

    if (showSlashPicker) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setPickerIndex((i) =>
          i <= 0 ? matchingCommands.length - 1 : i - 1
        );
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setPickerIndex((i) =>
          i >= matchingCommands.length - 1 ? 0 : i + 1
        );
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const chosen = matchingCommands[pickerIndex];
        if (chosen) {
          setTermInput(chosen.args ? `${chosen.cmd} ` : chosen.cmd);
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setPickerDismissed(true);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const typedLower = trimmedLeading.toLowerCase();
        const exact = SLASH_COMMANDS.find((c) => c.cmd === typedLower);
        if (exact && !exact.args) {
          runTerminalCommand(exact.cmd);
          setTermInput('');
        } else {
          const chosen = matchingCommands[pickerIndex];
          if (chosen) {
            applySelectedCommand(chosen);
          } else {
            runTerminalCommand(termInput);
            setTermInput('');
          }
        }
        return;
      }
    }

    if (e.key === 'Enter') {
      runTerminalCommand(termInput);
      setTermInput('');
      setPickerDismissed(false);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (termHistory.length === 0) return;
      const next = Math.min(historyIdx + 1, termHistory.length - 1);
      setHistoryIdx(next);
      setTermInput(termHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setTermInput('');
      } else {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setTermInput(termHistory[next]);
      }
    }
  };

  const filteredFolders = searchQuery.trim()
    ? DESKTOP_ITEMS.filter((i) =>
        i.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : [];

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/78 p-2.5 sm:p-4 backdrop-blur-xs">
      {/* Ultrawide curved monitor bezel matching Helmut's real room setup */}
      <div className="animate-fade-up relative flex h-[min(640px,93%)] w-full max-w-[1080px] flex-col overflow-hidden rounded-2xl border-[5px] border-[#151214] bg-[#0e0c10] shadow-[0_0_0_2px_#3a363c,0_28px_72px_rgba(0,0,0,0.88)]">
        {/* Subtle physical monitor top bar with Step Away escape */}
        <div className="flex shrink-0 items-center justify-between bg-[#151214] px-3 py-1 text-[10px] text-[#a6a2aa]">
          <span className="font-mono-ui tracking-wider uppercase">
            Helmut&apos;s PC
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#e4e0ea] transition-colors hover:bg-white/12 hover:text-white"
          >
            <span>Step Away</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Full desktop surface (transitions to official dark Windows 11 Bloom wallpaper after reboot) */}
        <div
          className="relative flex flex-1 flex-col overflow-hidden select-none"
          style={{
            background:
              systemState === 'post_crash'
                ? '#020412'
                : 'linear-gradient(155deg, #1d1538 0%, #5c2254 44%, #bf4e4f 80%, #ec8f57 100%)',
          }}
          onClick={() => {
            if (startOpen) setStartOpen(false);
          }}
        >
          {systemState === 'post_crash' && (
            <img
              src={ASSETS.win11BloomDark}
              alt="Windows 11 desktop wallpaper"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
          )}
          {/* Synthwave sunset mountain silhouette (only before crash reboot) */}
          {systemState !== 'post_crash' && (
            <svg
              viewBox="0 0 1200 320"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-10 h-64 w-full opacity-75"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="sunGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffe194" />
                  <stop offset="60%" stopColor="#ff8e66" />
                  <stop offset="100%" stopColor="#c43b68" />
                </linearGradient>
              </defs>
              <circle cx="780" cy="118" r="88" fill="url(#sunGlow)" opacity="0.88" />
              <polygon
                points="0,320 140,185 280,235 450,132 620,218 770,152 940,215 1090,145 1200,205 1200,320"
                fill="#1f1230"
                opacity="0.72"
              />
              <polygon
                points="0,320 190,220 350,260 560,180 715,248 900,192 1040,245 1200,198 1200,320"
                fill="#130b21"
              />
            </svg>
          )}

          {/* Subtle ambient dark tint so white desktop labels stay crisp */}
          <div className="pointer-events-none absolute inset-0 bg-[#0d0a14]/15" />

          {/* POST-CRASH EMPTY DESKTOP: untitled.txt -> closes to reveal happy_new_year_helmut.html envelope */}
          {systemState === 'post_crash' ? (
            <div
              className="relative z-10 flex flex-1 flex-col items-start justify-start p-5 pb-14"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setSelectedId(null);
                  setStartOpen(false);
                }
              }}
            >
              {!untitledClosed ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playClick();
                    setSelectedId('untitled_txt');
                    setNotepadOpen(true);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    sound.playClick();
                    setNotepadOpen(true);
                  }}
                  className={`animate-fade-up flex w-[88px] cursor-pointer flex-col items-center gap-1.5 rounded-[5px] border px-1.5 py-2 text-center transition-colors ${
                    selectedId === 'untitled_txt'
                      ? 'border-white/35 bg-white/14 backdrop-blur-[2px]'
                      : 'border-transparent hover:bg-white/10'
                  }`}
                >
                  <Win11TxtFileIcon className="h-11 w-11" />
                  <span
                    className="w-full text-[11.5px] font-medium leading-tight text-white"
                    style={{ textShadow: '0 1px 3px rgba(0,0,0,0.92)' }}
                  >
                    untitled.txt
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playClick();
                    setSelectedId('holiday_html');
                    setLetterOpen(true);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    sound.playClick();
                    setLetterOpen(true);
                  }}
                  className={`animate-fade-up flex w-[132px] cursor-pointer flex-col items-center gap-2 rounded-[6px] border px-2 py-2.5 text-center transition-colors ${
                    selectedId === 'holiday_html'
                      ? 'border-white/35 bg-white/14 backdrop-blur-[2px]'
                      : 'border-transparent hover:bg-white/10'
                  }`}
                >
                  <HolidayEnvelopeIcon className="h-12 w-14 animate-float-soft" />
                  <span
                    className="w-full break-words text-[11px] font-medium leading-tight text-white"
                    style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
                  >
                    happy_new_year_
                    <br />
                    helmut.html
                  </span>
                </button>
              )}

              {/* Windows 11 Dark-mode Notepad window for untitled.txt */}
              {notepadOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="animate-fade-up absolute inset-x-4 top-6 bottom-16 z-20 mx-auto flex max-w-2xl flex-col overflow-hidden rounded-[10px] border border-white/16 bg-[#202024]/96 text-[#f2f2f6] shadow-[0_24px_64px_rgba(0,0,0,0.82)] backdrop-blur-2xl"
                >
                  {/* Notepad Tabbed Title Bar (window controls flush to top-right corner) */}
                  <div className="flex h-9 shrink-0 items-end justify-between bg-[#1b1b1f] pl-2">
                    <div className="flex items-center gap-2 rounded-t-[8px] border border-b-0 border-white/10 bg-[#27272c] px-3 py-1.5 text-[11.5px] font-medium text-white">
                      <Win11TxtFileIcon className="h-4 w-4" />
                      <span>untitled.txt</span>
                      <button
                        type="button"
                        onClick={handleCloseUntitled}
                        className="ml-5 cursor-pointer rounded p-0.5 text-[#b0b0ba] hover:bg-white/12 hover:text-white"
                        aria-label="Close tab"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex h-full items-stretch self-stretch">
                      <button
                        type="button"
                        onClick={handleCloseUntitled}
                        className="flex h-full w-11 cursor-pointer items-center justify-center text-[#d4d4dc] transition-colors hover:bg-white/10"
                        aria-label="Minimize"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => sound.playClick()}
                        className="flex h-full w-11 cursor-pointer items-center justify-center text-[#d4d4dc] transition-colors hover:bg-white/10"
                        aria-label="Maximize"
                      >
                        <Maximize2 className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCloseUntitled}
                        className="flex h-full w-11 cursor-pointer items-center justify-center text-[#d4d4dc] transition-colors hover:bg-[#c42b1c] hover:text-white"
                        aria-label="Close"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Minimal Notepad Menu Bar */}
                  <div className="flex shrink-0 items-center gap-4 border-b border-white/8 bg-[#27272c] px-4 py-1 text-[11px] text-[#c8c8d2]">
                    <span>File</span>
                    <span>Edit</span>
                    <span>View</span>
                  </div>

                  {/* Notepad Text Body */}
                  <div className="font-mono-ui flex-1 overflow-y-auto bg-[#1e1e22] px-6 py-5 text-[13.5px] leading-[1.7] text-[#ececf2] select-text whitespace-pre-wrap">
                    {UNTITLED_LETTER_TEXT}
                  </div>

                  {/* Notepad Status Bar */}
                  <div className="flex shrink-0 items-center justify-between border-t border-white/8 bg-[#242429] px-4 py-1 text-[10px] text-[#9e9eaa]">
                    <span>Ln 1, Col 1</span>
                    <span>100% · UTF-8</span>
                  </div>
                </div>
              )}

              {/* Google Chrome window displaying happy_new_year_helmut.html */}
              {letterOpen && (
                <NewYearBrowserModal
                  onClose={() => setLetterOpen(false)}
                  onLetterOpened={onLetterOpened}
                />
              )}
            </div>
          ) : (
            /* Normal Desktop Icon Grid (vertical columns flowing top-to-bottom) */
            <div
              className="relative z-10 grid flex-1 grid-flow-col grid-rows-6 content-start justify-start gap-x-1 gap-y-1.5 overflow-hidden p-3 pb-14"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setSelectedId(null);
                  setStartOpen(false);
                }
              }}
            >
            {DESKTOP_ITEMS.map((item) => {
              const isClickable =
                item.app === 'google' ||
                item.app === 'telegram' ||
                item.app === 'terminal' ||
                item.app === 'tetris' ||
                item.app === 'r6';
              const selected = isClickable && selectedId === item.id;
              const iconContent = (
                <>
                  {item.kind === 'trash' ? (
                    <Win11RecycleBinIcon className="h-9 w-9" />
                  ) : item.app === 'terminal' ? (
                    <CommandPromptIcon className="h-9 w-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
                  ) : item.app === 'google' ? (
                    <ChromeBadgeIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : item.app === 'telegram' ? (
                    <TelegramIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : item.app === 'tetris' ? (
                    <TetrIoIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : item.app === 'r6' ? (
                    <RainbowSixIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : item.badge === 'discord' ? (
                    <DiscordBadgeIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : item.badge === 'steam' ? (
                    <SteamBadgeIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : item.badge === 'lmstudio' ? (
                    <LmStudioIcon className="h-9 w-9 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />
                  ) : (
                    <Win11FolderIcon className="h-9 w-9" />
                  )}
                  <span
                    className="line-clamp-2 w-full text-[11px] font-medium leading-tight text-white"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.92), 0 0 4px rgba(0,0,0,0.65)' }}
                  >
                    {item.name}
                  </span>
                </>
              );

              if (!isClickable) {
                return (
                  <div
                    key={item.id}
                    className="flex w-[76px] cursor-default select-none flex-col items-center gap-1 rounded-[4px] border border-transparent px-1 py-1.5 text-center"
                  >
                    {iconContent}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playClick();
                    setSelectedId(item.id);
                    setStartOpen(false);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    handleOpenItem(item);
                  }}
                  title={`Double-click to open ${item.name}`}
                  className={`flex w-[76px] cursor-pointer flex-col items-center gap-1 rounded-[4px] border px-1 py-1.5 text-center transition-colors ${
                    selected
                      ? 'border-white/40 bg-white/20 backdrop-blur-[2px]'
                      : 'border-transparent hover:border-white/18 hover:bg-white/10'
                  }`}
                >
                  {iconContent}
                </button>
              );
            })}
            </div>
          )}

          {/* Open File Explorer Window (Windows 11 Fluent Mica dark theme) */}
          {openApp === 'explorer' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-fade-up absolute inset-x-4 top-5 bottom-16 z-20 mx-auto flex max-w-3xl flex-col overflow-hidden rounded-[10px] border border-white/18 bg-[#202024]/94 text-[#f5f5f7] shadow-[0_24px_60px_rgba(0,0,0,0.72)] backdrop-blur-2xl"
            >
              {/* Windows 11 Tabbed Title Bar */}
              <div className="flex shrink-0 items-center justify-between bg-[#1c1c20]/95 pl-3 pt-1.5">
                <div className="flex items-center gap-2 rounded-t-[8px] border border-b-0 border-white/10 bg-[#2a2a30] px-3 py-1.5 text-xs font-medium text-white">
                  <Win11FolderIcon className="h-4 w-4" />
                  <span>{activeFolder}</span>
                  <button
                    type="button"
                    onClick={() => setOpenApp('none')}
                    className="ml-3 rounded p-0.5 text-[#b5b5be] hover:bg-white/12 hover:text-white"
                    aria-label="Close tab"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex items-center self-start">
                  <button
                    type="button"
                    onClick={() => setOpenApp('none')}
                    className="flex h-8 w-11 cursor-pointer items-center justify-center text-[#d4d4dc] hover:bg-white/10"
                    aria-label="Minimize"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => sound.playClick()}
                    className="flex h-8 w-11 cursor-pointer items-center justify-center text-[#d4d4dc] hover:bg-white/10"
                    aria-label="Maximize"
                  >
                    <Maximize2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setOpenApp('none');
                    }}
                    className="flex h-8 w-11 cursor-pointer items-center justify-center text-[#d4d4dc] hover:bg-[#c42b1c] hover:text-white"
                    aria-label="Close"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Explorer Address Bar */}
              <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#2a2a30] px-3 py-2 text-xs text-[#d6d6de]">
                <div className="flex flex-1 items-center gap-1.5 rounded-[6px] border border-white/10 bg-[#1f1f24] px-2.5 py-1.5">
                  <Monitor className="h-3.5 w-3.5 text-[#8cc8ff]" />
                  <ChevronRight className="h-3 w-3 text-[#8e8e98]" />
                  <span>Desktop</span>
                  {activeFolder !== 'Desktop' && (
                    <>
                      <ChevronRight className="h-3 w-3 text-[#8e8e98]" />
                      <span className="font-medium text-white">{activeFolder}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Explorer Body */}
              <div className="flex flex-1 overflow-hidden bg-[#19191d]">
                <div className="hidden w-44 shrink-0 flex-col gap-0.5 border-r border-white/8 bg-[#202025] p-2 text-xs sm:flex">
                  {[
                    { label: 'Home', icon: Home },
                    { label: 'Desktop', icon: Monitor },
                    { label: 'Downloads', icon: FolderOpen },
                    { label: 'Photos', icon: ImageIcon },
                    { label: 'Maps', icon: Compass },
                  ].map((nav) => {
                    const Icon = nav.icon;
                    const active = activeFolder === nav.label;
                    return (
                      <button
                        key={nav.label}
                        type="button"
                        onClick={() => openExplorer(nav.label)}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? 'bg-white/12 font-medium text-white'
                            : 'text-[#d0d0d8] hover:bg-white/8'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-[#60cdff]" />
                        <span>{nav.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <Win11FolderIcon className="h-14 w-14 opacity-90" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    {activeFolder}
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#a6a6b2]">
                    Files and actions inside this folder will be added in the next
                    story step.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={openGoogle}
                      className="flex cursor-pointer items-center gap-2 rounded-[6px] bg-[#26b8cf] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1fa1b6]"
                    >
                      <ChromeBadgeIcon className="h-3.5 w-3.5" />
                      <span>Open Google</span>
                    </button>
                    <button
                      type="button"
                      onClick={openTerminal}
                      className="flex cursor-pointer items-center gap-2 rounded-[6px] border border-white/18 bg-[#2c2c34] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#383842]"
                    >
                      <CommandPromptIcon className="h-4 w-4" />
                      <span>Open Command Prompt</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Open Windows 11 Command Prompt Window (matches Windows 11 tab styling) */}
          {systemState !== 'post_crash' && openApp === 'terminal' && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (systemState === 'ram_alert' || systemState === 'karina_dissolve') return;
                if (cmdPhase === 'pause') {
                  continueFromPause();
                } else if (
                  cmdPhase === 'booting' ||
                  cmdPhase === 'debug' ||
                  cmdPhase === 'post_debug'
                ) {
                  finishCurrentPhase(cmdPhase);
                } else {
                  termInputRef.current?.focus();
                }
              }}
              className={`animate-fade-up absolute inset-x-4 top-5 bottom-16 z-20 mx-auto flex max-w-3xl flex-col overflow-hidden rounded-[10px] border bg-[#0c0c0c] text-[#e6e6e6] shadow-[0_24px_64px_rgba(0,0,0,0.82)] ${
                systemState === 'ram_alert'
                  ? 'animate-ram-shake border-[#a85c5c] shadow-[0_18px_48px_rgba(120,40,40,0.32)]'
                  : 'border-white/15'
              }`}
            >
              {/* Windows 11 Command Prompt Tabbed Title Bar */}
              <div className="flex h-9 shrink-0 items-end justify-between bg-[#1e1e1e] pl-2">
                <div className="flex items-center">
                  <div className="flex items-center gap-2 rounded-t-[8px] bg-[#0c0c0c] px-3 py-1.5 text-[11.5px] font-medium text-[#f2f2f2]">
                    <CommandPromptIcon className="h-4 w-4 shrink-0" />
                    <span>Command Prompt</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenApp('none');
                      }}
                      className="ml-6 rounded p-0.5 text-[#a0a0a0] hover:bg-white/12 hover:text-white"
                      aria-label="Close tab"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="ml-1 flex items-center text-[#c0c0c0]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-l-[5px] hover:bg-white/10"
                      aria-label="New tab"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                      }}
                      className="flex h-7 w-6 cursor-pointer items-center justify-center rounded-r-[5px] hover:bg-white/10"
                      aria-label="Tab menu"
                    >
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="flex h-full items-stretch self-stretch">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenApp('none');
                    }}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#d4d4d4] transition-colors hover:bg-white/10"
                    aria-label="Minimize"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playClick();
                    }}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#d4d4d4] transition-colors hover:bg-white/10"
                    aria-label="Maximize"
                  >
                    <Maximize2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playClick();
                      setOpenApp('none');
                    }}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#d4d4d4] transition-colors hover:bg-[#c42b1c] hover:text-white"
                    aria-label="Close"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Visible Karina Memory Gauge (max 1.00 GB) + live emotion preview */}
              {cmdPhase === 'ready' && (
                <div className="flex shrink-0 flex-col border-b border-white/10 bg-[#141418]">
                  <div className="flex items-center justify-between gap-3 px-4 py-1.5 font-mono-ui text-[11px]">
                    <span className="shrink-0 text-[#9ad8ff]">Karina Memory</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          validCmdCount >= 4
                            ? 'bg-[#d06666]'
                            : validCmdCount >= 3
                              ? 'bg-[#e3b341]'
                              : 'bg-[#58a6ff]'
                        }`}
                        style={{
                          width: `${Math.min(100, (validCmdCount / CRASH_AFTER_COMMANDS) * 100)}%`,
                        }}
                      />
                    </div>
                    <span
                      className={`shrink-0 font-semibold ${
                        validCmdCount >= 4 ? 'text-[#e08282]' : 'text-[#dce6ef]'
                      }`}
                    >
                      {Math.min(1, validCmdCount / CRASH_AFTER_COMMANDS).toFixed(2)} / 1.00 GB
                    </span>
                  </div>

                </div>
              )}

              {/* Scrollable Command Prompt Buffer */}
              <div
                ref={termScrollRef}
                className="font-mono-ui relative flex flex-1 flex-col overflow-y-auto px-4 py-3 text-[12.5px] leading-[1.48] select-text"
              >
                {termLines.map((line) => {
                  if (line.kind === 'pixel_karina') {
                    const em = line.emotion ?? 'idle';
                    const mood = line.moodLine ?? 'Status: awaiting commands ★';
                    return (
                      <div
                        key={line.id}
                        className={`animate-fade-up my-2 flex flex-col items-start gap-1.5 ${
                          systemState === 'karina_dissolve' ? 'opacity-20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={KARINA_EMOTION_META[em].src}
                            alt={`Pixel Karina (${em})`}
                            className="h-28 w-28 shrink-0 rounded-[4px] object-contain sm:h-32 sm:w-32"
                            style={{ imageRendering: 'pixelated' }}
                          />
                          <div className="font-mono-ui text-[11.5px] leading-relaxed text-[#7fd3ff]">
                            <p style={{ color: KARINA_EMOTION_META[em].accent }}>
                              {systemState === 'karina_dissolve'
                                ? scrambleToBinary(`[Student: Karina — ${KARINA_EMOTION_META[em].label}]`, glitchTick)
                                : `[Student: Karina — ${KARINA_EMOTION_META[em].label}]`}
                            </p>
                            <p className="text-[#d6d6dc]">
                              {systemState === 'karina_dissolve'
                                ? scrambleToBinary(mood, glitchTick)
                                : mood}
                            </p>
                            <p className="text-[#8e8e98]">
                              {systemState === 'karina_dissolve'
                                ? scrambleToBinary(KARINA_EMOTION_META[em].badge, glitchTick)
                                : KARINA_EMOTION_META[em].badge}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <pre
                      key={line.id}
                      className={`m-0 whitespace-pre-wrap break-words font-mono-ui ${
                        systemState === 'karina_dissolve'
                          ? 'text-[#60cdff]/70'
                          : line.kind === 'info'
                            ? 'text-[#7fd3ff]'
                            : line.kind === 'error'
                              ? 'text-[#ff7b72]'
                              : line.kind === 'warning'
                                ? 'text-[#f2cc60]'
                                : line.kind === 'divider'
                                  ? 'text-[#a5d6ff]'
                                  : line.kind === 'input'
                                    ? 'text-[#ffffff]'
                                    : 'text-[#cccccc]'
                      }`}
                    >
                      {systemState === 'karina_dissolve'
                        ? scrambleToBinary(line.text, glitchTick)
                        : line.text || ' '}
                    </pre>
                  );
                })}

                {systemState === 'ram_alert' || systemState === 'karina_dissolve' ? null : cmdPhase === 'pause' ? (
                  <div className="mt-3 flex items-center text-[#e6e6e6]">
                    <span>Press any key to continue . . .</span>
                    <span className="ml-1 inline-block h-3.5 w-2 animate-pulse bg-[#e6e6e6]" />
                  </div>
                ) : cmdPhase === 'ready' ? (
                  <div className="relative mt-0.5">
                    {showSlashPicker && (
                      <div
                        className="mb-1.5 max-h-56 overflow-y-auto rounded-[6px] border border-white/20 bg-[#141418] p-1 shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
                        role="listbox"
                        aria-label="Available slash commands"
                      >
                        {matchingCommands.map((def, idx) => {
                          const active = idx === pickerIndex;
                          return (
                            <button
                              key={def.cmd}
                              ref={active ? activeOptionRef : null}
                              type="button"
                              onMouseEnter={() => setPickerIndex(idx)}
                              onClick={(e) => {
                                e.stopPropagation();
                                applySelectedCommand(def);
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[4px] px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                                active
                                  ? 'bg-[#243447] text-white'
                                  : 'text-[#d4d4dc] hover:bg-white/8'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span className="font-semibold text-[#7fd3ff]">
                                  {def.cmd}
                                </span>
                                {def.args && (
                                  <span className="text-[#8e8e9c]">{def.args}</span>
                                )}
                                <span className="truncate text-[11px] text-[#a6a6b2]">
                                  {def.desc}
                                </span>
                              </div>
                              <span className="shrink-0 text-[9.5px] tracking-wider text-[#f2cc60]/85 uppercase">
                                {def.category}
                              </span>
                            </button>
                          );
                        })}
                        <div className="mt-1 border-t border-white/10 px-2.5 pt-1 text-[10px] text-[#7e7e8c]">
                          ↑↓ navigate · Tab insert · Enter select/run · Esc hide
                        </div>
                      </div>
                    )}

                    <div className="flex items-center">
                      <span className="shrink-0 text-[#cccccc]">
                        C:\Users\Helmut&gt;
                      </span>
                      <input
                        ref={termInputRef}
                        type="text"
                        value={termInput}
                        onChange={(e) => {
                          setTermInput(e.target.value);
                          setPickerDismissed(false);
                        }}
                        onKeyDown={handleTermKeyDown}
                        placeholder='Type "/" to choose a command...'
                        autoFocus
                        spellCheck={false}
                        autoComplete="off"
                        className="font-mono-ui w-full bg-transparent text-[12.5px] text-white placeholder-[#5a5a66] caret-white outline-none"
                        aria-label="Command Prompt input"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-1 flex items-center">
                    <span className="inline-block h-3.5 w-2 animate-pulse bg-[#cccccc]" />
                  </div>
                )}
              </div>

              {/* MUTED RED RAM OVERFLOW WARNING OVERLAY */}
              {systemState === 'ram_alert' && (
                <div className="animate-fade-up absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#140e0f]/86 px-6 text-center backdrop-blur-[2px]">
                  <div className="flex max-w-md flex-col items-center rounded-[10px] border border-[#9e5858] bg-[#1d1415] px-7 py-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
                    <AlertTriangle className="h-11 w-11 text-[#cc7474]" />
                    <p className="font-mono-ui mt-3 text-[18px] font-bold tracking-wide text-[#d98484] uppercase sm:text-[20px]">
                      Memory Limit Reached
                    </p>
                    <p className="font-mono-ui mt-2 text-[12.5px] font-medium text-[#cfa9a9]">
                      KARINA RAM: 1.00 / 1.00 GB (100%)
                    </p>
                    <p className="font-mono-ui mt-2.5 text-[13px] leading-relaxed text-[#e8dfdf]">
                      Karina&apos;s memory hit its limit, and Helmut never upgraded her RAM. What a shame!
                    </p>
                    <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full border border-[#8f5252]/55 bg-[#2d1c1d]">
                      <div className="h-full w-full bg-[#b05d5d]" />
                    </div>
                  </div>
                </div>
              )}

              {/* CONFUSED CHUNKY PIXEL KARINA DISSOLVING ACROSS THE ENTIRE TERMINAL */}
              {systemState === 'karina_dissolve' && (
                <div className="animate-fade-up absolute inset-0 z-30 flex flex-col items-center justify-end overflow-hidden bg-[#0a0a0d]/82 pb-10 text-center">
                  <BinaryDissolveKarina
                    src={ASSETS.karinaPixelConfused}
                    onComplete={handleDissolveComplete}
                  />
                  <p className="font-mono-ui relative z-10 px-6 text-[13.5px] text-[#e09898] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                    {scrambleToBinary('wait... what is happening to my memory...?', Math.max(0, glitchTick - 8))}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Open Google Chrome Window showing the exact same Tandem chat as on the phone (everything inside non-clickable) */}
          {systemState === 'normal' && openApp === 'google' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-fade-up absolute inset-x-3 top-3 bottom-14 z-20 mx-auto flex max-w-4xl flex-col overflow-hidden rounded-[10px] border border-white/20 bg-[#f7f6f3] shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:inset-x-6 sm:top-4 sm:bottom-15"
            >
              {/* Google Chrome dark tab strip with Tandem, YouTube, Karina's to-dos, and Amazon tabs */}
              <div className="flex h-9 shrink-0 items-end justify-between bg-[#202124] pl-2 text-xs text-[#e8eaed]">
                <div className="flex min-w-0 items-end gap-1 overflow-x-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChromeTab('tandem');
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-t-[8px] px-3 py-1.5 pr-3.5 transition-colors ${
                      chromeTab === 'tandem'
                        ? 'bg-[#323639] text-white'
                        : 'text-[#9aa0a6] hover:bg-[#2a2c30] hover:text-[#e8eaed]'
                    }`}
                  >
                    <TandemFavicon className="h-4 w-4 shrink-0" />
                    <span className="max-w-[125px] truncate text-[11.5px] font-medium">
                      Tandem — Karina
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChromeTab('youtube');
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-t-[8px] px-3 py-1.5 pr-3.5 transition-colors ${
                      chromeTab === 'youtube'
                        ? 'bg-[#323639] text-white'
                        : 'text-[#9aa0a6] hover:bg-[#2a2c30] hover:text-[#e8eaed]'
                    }`}
                  >
                    <span className="flex h-3 w-4 shrink-0 items-center justify-center rounded-[2.5px] bg-[#ff0000]">
                      <span className="ml-0.5 border-y-[2.5px] border-l-[4px] border-y-transparent border-l-white" />
                    </span>
                    <span className="max-w-[140px] truncate text-[11.5px] font-medium">
                      Matan Even - YouTube
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChromeTab('todos');
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-t-[8px] px-3 py-1.5 pr-3.5 transition-colors ${
                      chromeTab === 'todos'
                        ? 'bg-[#323639] text-white'
                        : 'text-[#9aa0a6] hover:bg-[#2a2c30] hover:text-[#e8eaed]'
                    }`}
                  >
                    <img
                      src={ASSETS.faviconTodos}
                      alt=""
                      className="h-4 w-4 shrink-0 rounded-[3px] object-cover"
                    />
                    <span className="max-w-[125px] truncate text-[11.5px] font-medium">
                      Karina&apos;s to-dos
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChromeTab('amazon');
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-t-[8px] px-3 py-1.5 pr-3.5 transition-colors ${
                      chromeTab === 'amazon'
                        ? 'bg-[#323639] text-white'
                        : 'text-[#9aa0a6] hover:bg-[#2a2c30] hover:text-[#e8eaed]'
                    }`}
                  >
                    <AmazonFavicon className="h-4 w-4 shrink-0" />
                    <span className="max-w-[130px] truncate text-[11.5px] font-medium">
                      Amazon.com : nintendo switch 2
                    </span>
                  </button>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none mb-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#9aa0a6]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="flex h-full shrink-0 items-stretch self-stretch">
                  <button
                    type="button"
                    onClick={() => setOpenApp('none')}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#c4c7c5] transition-colors hover:bg-white/10"
                    aria-label="Minimize"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => sound.playClick()}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#c4c7c5] transition-colors hover:bg-white/10"
                    aria-label="Maximize"
                  >
                    <Maximize2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setOpenApp('none');
                    }}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#c4c7c5] transition-colors hover:bg-[#c42b1c] hover:text-white"
                    aria-label="Close"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Non-clickable Chrome address/navigation toolbar */}
              <div
                aria-hidden="true"
                className="pointer-events-none flex shrink-0 select-none items-center gap-2 border-b border-[#1c1e21] bg-[#323639] px-2.5 py-1.5 text-[#9aa0a6]"
              >
                <div className="flex items-center gap-1.5">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <ArrowRight className="h-3.5 w-3.5 opacity-45" />
                  <RotateCw className="h-3.5 w-3.5" />
                </div>
                <div className="flex flex-1 items-center gap-2 rounded-full bg-[#202124] px-3 py-1 text-[11.5px] text-[#e8eaed]">
                  <Lock className="h-3 w-3 shrink-0 text-[#9aa0a6]" />
                  <span className="truncate">
                    {chromeTab === 'youtube'
                      ? 'youtube.com/@matanevenoff/videos'
                      : chromeTab === 'todos'
                        ? 'karinas-to-dos.ai.studio'
                        : chromeTab === 'amazon'
                          ? 'amazon.com/s?k=nintendo+switch+2&crid=V5D4ZME8UP4D&sprefix=nintendo+switch+2%2Caps%2C297&ref=nb_sb_ss_p13n-expert-pd-ops-ranker_1_17'
                          : 'tandem.net/chat/karina'}
                  </span>
                </div>
                <Star className="h-3.5 w-3.5" />
              </div>

              {/* Tab viewport: YouTube, Karina's to-dos, Amazon, OR Tandem (all non-functional inside) */}
              {chromeTab === 'youtube' ? (
                <MatanYouTubeView />
              ) : chromeTab === 'todos' ? (
                <KarinaTodosView />
              ) : chromeTab === 'amazon' ? (
                <AmazonSwitchView />
              ) : (
              <div className="flex flex-1 flex-col overflow-hidden bg-[#f7f6f3] select-none">
                {/* Tandem chat header matching PrologueScene */}
                <div className="pointer-events-none flex shrink-0 items-center justify-between border-b border-[#e9e7e2] bg-white px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <ArrowLeft className="h-5 w-5 text-[#1f1f1f]" strokeWidth={2} aria-hidden="true" />
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#e3e1dc] bg-[#f4e7d3]">
                      <CleanPortrait
                        src={getKarinaPhonePortraitUrl()}
                        alt="Karina"
                        className="h-full w-full"
                      />
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold leading-tight text-[#1a1a1c]">
                        Karina
                      </h2>
                      <p className="text-[11px] text-[#757470]">{clock.dateTandem}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 text-[#1f1f1f]">
                    <Phone className="h-[19px] w-[19px]" strokeWidth={1.8} aria-hidden="true" />
                    <MoreHorizontal className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </div>
                </div>

                {/* Chat messages canvas matching PrologueScene (scrollable, items non-clickable) */}
                <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-[#f7f6f3] px-4 py-3">
                  <div className="pointer-events-none my-0.5 self-center rounded-full bg-[#e9e7e2] px-3 py-0.5 text-[10.5px] font-medium text-[#656460]">
                    {clock.dateWeekdayShort} · Tandem
                  </div>

                  {messages.map((m, idx) => {
                    const isHelmut = m.sender === 'helmut';
                    const urlMatch = m.text.match(/https?:\/\/\S+/i);
                    const embeddedUrl = urlMatch ? urlMatch[0] : null;
                    const bodyText = embeddedUrl ? m.text.replace(embeddedUrl, '').trim() : m.text;

                    if (isHelmut) {
                      return (
                        <div
                          key={m.id}
                          className="flex max-w-[82%] items-end gap-1.5 self-end"
                        >
                          <div className="flex flex-col items-end">
                            <div className="rounded-[20px] rounded-br-[6px] bg-[#26b8cf] px-4 py-2.5 text-[13.5px] leading-snug text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
                              <p className="whitespace-pre-line">{m.text}</p>
                            </div>
                            <span className="font-mono-ui mt-0.5 px-1.5 text-[9.5px] text-[#8a8984]">
                              {m.time || clock.time24}
                            </span>
                          </div>
                          <div className="mb-4 h-6 w-6 shrink-0 overflow-hidden rounded-full border border-[#dcdad4] bg-[#f4e7d3] shadow-xs">
                            <CleanPortrait
                              src={getHelmutPortraitUrl('neutral')}
                              alt="Helmut"
                              className="h-full w-full"
                            />
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={m.id}
                        className="flex max-w-[80%] flex-col self-start"
                      >
                        {embeddedUrl ? (
                          <div className="rounded-[20px] rounded-bl-[6px] bg-[#e9e8e4] px-4 py-2.5 text-left text-[13.5px] leading-snug text-[#1c1c1e] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                            {bodyText && <p className="whitespace-pre-line">{bodyText}</p>}
                            <div className="mt-2 flex items-center gap-1.5 rounded-xl border border-[#26b8cf]/35 bg-white px-3 py-2 text-[12px] font-semibold text-[#137c8e] underline decoration-[#26b8cf]/50 underline-offset-2">
                              <span className="min-w-0 break-all">{embeddedUrl}</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-[20px] rounded-bl-[6px] bg-[#e9e8e4] px-4 py-2.5 text-[13.5px] leading-snug text-[#1c1c1e] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                            <p className="whitespace-pre-line">{m.text}</p>
                          </div>
                        )}
                        <span className="font-mono-ui mt-0.5 px-1.5 text-[9.5px] text-[#8a8984]">
                          {m.time || (idx === 0 ? clock.prevMinute24 : clock.time24)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Tandem bottom composer strip matching PrologueScene (non-clickable) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none flex shrink-0 items-center gap-2.5 border-t border-[#e9e7e2] bg-white px-4 py-2.5 text-[#8c8b87]"
                >
                  <Camera className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                  <div className="flex flex-1 items-center justify-between rounded-full border border-[#dfddd7] bg-[#fbfbfa] py-1.5 pl-3.5 pr-2">
                    <span className="text-[12.5px] text-[#a6a5a0]">
                      Type your message
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ecebe7] text-[#6d6c68]">
                      <Languages className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </span>
                  </div>
                  <Mic className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                </div>
              </div>
              )}
            </div>
          )}

          {/* Open Telegram Desktop Window with Волна на двоих music channel */}
          {systemState === 'normal' && openApp === 'telegram' && (
            <TelegramModal onClose={() => setOpenApp('none')} />
          )}

          {/* Real playable TETR.IO game */}
          {systemState === 'normal' && openApp === 'tetris' && (
            <TetrIoModal onClose={() => setOpenApp('none')} />
          )}

          {/* Simulated Rainbow Six Siege Breach Range */}
          {systemState === 'normal' && openApp === 'r6' && (
            <RainbowSixModal onClose={() => setOpenApp('none')} />
          )}

          {/* Windows 11 Start Menu Popup */}
          {startOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-fade-up absolute bottom-14 left-1/2 z-30 flex w-[min(460px,92%)] -translate-x-1/2 flex-col overflow-hidden rounded-[12px] border border-white/15 bg-[#202026]/88 text-white shadow-[0_24px_60px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
            >
              <div className="p-4 pb-3">
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#17171c]/90 px-3.5 py-2 text-xs text-[#d6d6de]">
                  <Search className="h-3.5 w-3.5 text-[#a0a0aa]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="Search for apps, settings, and documents"
                    className="w-full bg-transparent text-xs text-white placeholder-[#9696a2] outline-none"
                  />
                </div>
              </div>

              {filteredFolders.length > 0 ? (
                <div className="max-h-56 overflow-y-auto px-4 pb-4">
                  <p className="mb-2 text-[11px] font-semibold text-[#b8b8c2]">
                    Best match
                  </p>
                  <div className="space-y-1">
                    {filteredFolders.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleOpenItem(item)}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-[6px] px-2.5 py-2 text-left text-xs text-white hover:bg-white/10"
                      >
                        {item.app === 'terminal' ? (
                          <CommandPromptIcon className="h-4.5 w-4.5" />
                        ) : item.app === 'google' ? (
                          <ChromeBadgeIcon className="h-4.5 w-4.5" />
                        ) : item.app === 'telegram' ? (
                          <TelegramIcon className="h-4.5 w-4.5" />
                        ) : (
                          <Win11FolderIcon className="h-5 w-5" />
                        )}
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-5 pb-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Pinned</span>
                    <span className="rounded bg-white/8 px-2 py-0.5 text-[10px] text-[#d0d0d8]">
                      All apps &gt;
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      {
                        label: 'File Explorer',
                        icon: <Win11FolderIcon className="h-8 w-8" />,
                        onClick: () => openExplorer('Desktop'),
                      },
                      {
                        label: 'CMD',
                        icon: <CommandPromptIcon className="h-8 w-8" />,
                        onClick: openTerminal,
                      },
                      {
                        label: 'Google',
                        icon: <ChromeBadgeIcon className="h-8 w-8" />,
                        onClick: openGoogle,
                      },
                      {
                        label: 'Telegram',
                        icon: <TelegramIcon className="h-8 w-8" />,
                        onClick: openTelegram,
                      },
                      {
                        label: 'Steam',
                        icon: <SteamBadgeIcon className="h-8 w-8" />,
                        onClick: () => openExplorer('Steam'),
                      },
                      {
                        label: 'Maps',
                        icon: (
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2d8a68] to-[#1a5c46]">
                            <Compass className="h-4.5 w-4.5 text-white" />
                          </div>
                        ),
                        onClick: () => openExplorer('Maps'),
                      },
                      {
                        label: 'Photos',
                        icon: (
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#4d7ea8] to-[#2b4d6e]">
                            <ImageIcon className="h-4.5 w-4.5 text-white" />
                          </div>
                        ),
                        onClick: () => openExplorer('Photos'),
                      },
                      {
                        label: 'Settings',
                        icon: (
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3c3c46]">
                            <Settings className="h-4.5 w-4.5 text-[#d4d4de]" />
                          </div>
                        ),
                        onClick: () => sound.playClick(),
                      },
                    ].map((app) => (
                      <button
                        key={app.label}
                        type="button"
                        onClick={app.onClick}
                        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-[6px] p-2 text-center hover:bg-white/10"
                      >
                        {app.icon}
                        <span className="w-full truncate text-[11px] text-[#e4e4ec]">
                          {app.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-white/10 bg-[#17171c]/92 px-5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 overflow-hidden rounded-full border border-white/25 bg-[#f4e7d3]">
                    <CleanPortrait
                      src={getHelmutPortraitUrl('neutral')}
                      alt="Helmut"
                      className="h-full w-full"
                    />
                  </div>
                  <span className="text-xs font-medium text-white">Helmut</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  title="Step away from PC"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[5px] text-[#e4e4ec] hover:bg-white/12"
                >
                  <Power className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Windows 11 Toast Notification (bottom-right above taskbar) */}
          {systemState === 'normal' && showToast && openApp === 'none' && lastKarinaMsg && (
            <button
              type="button"
              onClick={openGoogle}
              className="animate-fade-up absolute right-3 bottom-14 z-20 flex w-72 cursor-pointer items-start gap-3 rounded-[10px] border border-white/16 bg-[#202026]/92 p-3 text-left text-white shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-colors hover:bg-[#2a2a32]/95"
            >
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#f4e7d3]">
                <CleanPortrait
                  src={getKarinaPhonePortraitUrl()}
                  alt="Karina"
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#5ad3e6]">
                    Tandem · Karina
                  </span>
                  <span className="font-mono-ui text-[9.5px] text-[#a0a0aa]">
                    {clock.time24}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-[#ececf2]">
                  {lastKarinaMsg.text}
                </p>
              </div>
            </button>
          )}

          {/* Authentic Frosted Acrylic Centered Taskbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-0 bottom-0 z-30 flex h-12 items-center justify-between border-t border-white/12 bg-[#1c1c22]/82 px-2.5 text-[#f0f0f5] backdrop-blur-2xl"
          >
            {/* Left: Weather widget (non-clickable) */}
            <div className="hidden w-40 cursor-default items-center gap-2 rounded-[5px] px-2 py-1 text-[11px] sm:flex">
              <Cloud className="h-4 w-4 text-[#a8d4ff]" />
              <div className="leading-tight">
                <p className="font-semibold text-white">+4°C</p>
                <p className="text-[9.5px] text-[#c2c2cc]">Cloudy</p>
              </div>
            </div>

            {/* Center: Iconic centered dock (only CMD, Google, and Telegram are clickable) */}
            <div className="mx-auto flex items-center gap-1">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 cursor-default items-center justify-center rounded-[5px]"
              >
                <Win11Logo className="h-5 w-5" />
              </div>

              {systemState === 'post_crash' ? (
                <>
                  {notepadOpen && (
                    <button
                      type="button"
                      onClick={() => sound.playClick()}
                      title="untitled.txt - Notepad"
                      className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] bg-white/14"
                    >
                      <Win11TxtFileIcon className="h-5.5 w-5.5" />
                      <span className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[#60cdff]" />
                    </button>
                  )}
                  {untitledClosed && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setLetterOpen(true);
                      }}
                      title="Google Chrome — happy_new_year_helmut.html"
                      className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                        letterOpen ? 'bg-white/14' : 'hover:bg-white/10'
                      }`}
                    >
                      <ChromeBadgeIcon className="h-5.5 w-5.5" />
                      {letterOpen && (
                        <span className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[#60cdff]" />
                      )}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="hidden h-8 w-36 cursor-default items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 text-[11px] text-[#dcdce4] md:flex"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search</span>
                  </div>

                  {/* File Explorer taskbar icon (non-clickable) */}
                  <div
                    aria-hidden="true"
                    className="relative flex h-9 w-9 cursor-default items-center justify-center rounded-[5px]"
                  >
                    <Win11FolderIcon className="h-6 w-6" />
                  </div>

                  {/* Command Prompt taskbar icon (clickable) */}
                  <button
                    type="button"
                    onClick={openTerminal}
                    title="Command Prompt"
                    className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                      openApp === 'terminal' ? 'bg-white/14' : 'hover:bg-white/10'
                    }`}
                  >
                    <CommandPromptIcon className="h-6 w-6" />
                    {openApp === 'terminal' && (
                      <span className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[#60cdff]" />
                    )}
                  </button>

                  {/* Google Chrome taskbar icon (clickable) */}
                  <button
                    type="button"
                    onClick={openGoogle}
                    title="Google"
                    className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                      openApp === 'google' ? 'bg-white/14' : 'hover:bg-white/10'
                    }`}
                  >
                    <ChromeBadgeIcon className="h-6 w-6" />
                    {showToast && openApp !== 'google' && (
                      <span className="absolute top-1 right-1 h-2 w-2 rounded-full border border-[#1c1c22] bg-[#ff5a52]" />
                    )}
                    {openApp === 'google' && (
                      <span className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[#60cdff]" />
                    )}
                  </button>

                  {/* Telegram Desktop taskbar icon (clickable) */}
                  <button
                    type="button"
                    onClick={openTelegram}
                    title="Telegram"
                    className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                      openApp === 'telegram' ? 'bg-white/14' : 'hover:bg-white/10'
                    }`}
                  >
                    <TelegramIcon className="h-6 w-6" />
                    {openApp === 'telegram' && (
                      <span className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[#60cdff]" />
                    )}
                  </button>
                </>
              )}
            </div>

            {/* Right: Authentic Windows 11 system tray & live stacked clock (non-clickable) */}
            <div className="flex w-40 cursor-default items-center justify-end gap-2 text-[#e8e8ef]">
              <ChevronUp className="hidden h-3.5 w-3.5 text-[#b8b8c4] sm:block" />
              <span className="hidden text-[10px] font-medium text-[#e0e0e8] sm:inline">
                ENG
              </span>
              <div className="hidden items-center gap-1.5 sm:flex">
                <Wifi className="h-3.5 w-3.5" />
                <Volume2 className="h-3.5 w-3.5" />
              </div>
              <div className="flex items-center gap-2 rounded-[5px] px-1.5 py-1 text-right">
                <div className="font-mono-ui leading-[1.2] text-[10.5px]">
                  <p className="font-medium text-white">{clock.time24}</p>
                  <p className="text-[9.5px] text-[#d2d2dc]">{clock.dateNumeric}</p>
                </div>
                <Bell className="h-3.5 w-3.5 text-[#d8d8e2]" />
              </div>
              <div className="h-6 w-[2px] rounded-full bg-white/25" />
            </div>
          </div>

          {/* FULL-MONITOR BLUE SCREEN OF DEATH (BSOD) */}
          {systemState === 'bsod' && (
            <div className="absolute inset-0 z-50 flex flex-col justify-center bg-[#0067c0] px-10 py-10 text-white sm:px-16">
              <p className="text-[76px] leading-none font-light sm:text-[96px]">:(</p>
              <p className="mt-6 max-w-xl text-[19px] leading-snug font-normal sm:text-[22px]">
                Your PC ran into a problem and needs to restart. We&apos;re just
                collecting some error info, and then we&apos;ll restart for you.
              </p>
              <p className="mt-6 text-[18px] font-normal sm:text-[20px]">
                {bsodPercent}% complete
              </p>
              <div className="mt-7 flex items-start gap-5">
                <BsodQrCode />
                <div className="space-y-1.5 text-[11.5px] leading-relaxed text-white/90 sm:text-[12.5px]">
                  <p>
                    For more information about this issue and possible fixes, visit
                    https://www.windows.com/stopcode
                  </p>
                  <p className="pt-1">If you call a support person, give them this info:</p>
                  <p className="font-mono-ui text-white">
                    Stop code: MEMORY_OVERFLOW_TOO_MANY_REQUESTS
                  </p>
                  <p className="font-mono-ui text-white/95">
                    What failed: karina_core.exe
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* FULL-MONITOR REBOOTING BLACK SCREEN WITH SPINNING RING */}
          {systemState === 'rebooting' && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#000000] text-white">
              <div className="animate-win-spin h-10 w-10 rounded-full border-[3px] border-white/20 border-t-white" />
              <p className="mt-6 text-[17px] font-light tracking-wide text-white/90">
                Restarting...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
