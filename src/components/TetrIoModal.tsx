import { useCallback, useEffect, useState } from 'react';
import { Maximize2, Minus, RotateCcw, X } from 'lucide-react';
import { sound } from '../game/audio';

interface TetrIoModalProps {
  onClose: () => void;
}

type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

const BOARD_W = 10;
const BOARD_H = 20;

const PIECE_TYPES: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

// TETR.IO piece palette
const PIECE_COLORS: Record<PieceType, { base: string; hi: string; lo: string }> = {
  I: { base: '#34d8a6', hi: '#6ff2c9', lo: '#1e9d76' },
  O: { base: '#d4be46', hi: '#ede07b', lo: '#9e8a26' },
  T: { base: '#b951b5', hi: '#df7cda', lo: '#843180' },
  S: { base: '#81c94c', hi: '#a9e47c', lo: '#57942d' },
  Z: { base: '#d24e62', hi: '#ec7c8e', lo: '#992e40' },
  J: { base: '#6257c7', hi: '#8d84e8', lo: '#3f3694' },
  L: { base: '#d58145', hi: '#eda773', lo: '#9e5624' },
};

// Rotation states in 4x4 or 3x3 normalized matrices
const SHAPES: Record<PieceType, number[][][]> = {
  I: [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ],
  ],
  O: [
    [
      [1, 1],
      [1, 1],
    ],
  ],
  T: [
    [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  S: [
    [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 0, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  Z: [
    [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
  J: [
    [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 1],
      [0, 1, 0],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  ],
  L: [
    [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [1, 0, 0],
    ],
    [
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
  ],
};

function createEmptyBoard(): Array<Array<PieceType | null>> {
  return Array.from({ length: BOARD_H }, () => Array<PieceType | null>(BOARD_W).fill(null));
}

function shuffleBag(): PieceType[] {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function getMatrix(type: PieceType, rot: number): number[][] {
  const list = SHAPES[type];
  return list[((rot % list.length) + list.length) % list.length];
}

function collides(
  board: Array<Array<PieceType | null>>,
  type: PieceType,
  rot: number,
  x: number,
  y: number
): boolean {
  const m = getMatrix(type, rot);
  for (let r = 0; r < m.length; r++) {
    for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      const nx = x + c;
      const ny = y + r;
      if (nx < 0 || nx >= BOARD_W || ny >= BOARD_H) return true;
      if (ny >= 0 && board[ny][nx] !== null) return true;
    }
  }
  return false;
}

function getSpawnX(type: PieceType): number {
  return type === 'O' ? 4 : 3;
}

/** Crisp beveled block matching TETR.IO's tile aesthetic */
function MinoCell({
  type,
  size = 18,
  ghost = false,
}: {
  type: PieceType;
  size?: number;
  ghost?: boolean;
}) {
  if (ghost) {
    return (
      <div
        className="box-border border border-white/25 bg-white/[0.04]"
        style={{ width: size, height: size }}
      />
    );
  }
  const color = PIECE_COLORS[type];
  return (
    <div
      className="box-border"
      style={{
        width: size,
        height: size,
        backgroundColor: color.base,
        borderTop: `2px solid ${color.hi}`,
        borderLeft: `2px solid ${color.hi}`,
        borderRight: `2px solid ${color.lo}`,
        borderBottom: `2px solid ${color.lo}`,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.18)',
      }}
    />
  );
}

/** Mini preview matrix for HOLD and NEXT queues */
function MiniPiece({ type, cellSize = 11 }: { type: PieceType; cellSize?: number }) {
  const m = getMatrix(type, 0);
  // Trim empty rows/cols so every piece centers tightly
  const rows = m.filter((r) => r.some((v) => v === 1));
  const usedCols: number[] = [];
  for (let c = 0; c < m[0].length; c++) {
    if (rows.some((r) => r[c] === 1)) usedCols.push(c);
  }
  const trimmed = rows.map((r) => usedCols.map((c) => r[c]));

  return (
    <div className="flex flex-col items-center justify-center">
      {trimmed.map((row, r) => (
        <div key={r} className="flex">
          {row.map((cell, c) =>
            cell ? (
              <MinoCell key={c} type={type} size={cellSize} />
            ) : (
              <div key={c} style={{ width: cellSize, height: cellSize }} />
            )
          )}
        </div>
      ))}
    </div>
  );
}

/** Crisp TETR.IO desktop shortcut icon */
export function TetrIoIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18.5" fill="#ffffff" stroke="#d4d7de" strokeWidth="1" />
      {/* Pink T-piece left */}
      <rect x="8.5" y="12" width="10" height="4.2" rx="0.6" fill="#df4dc4" />
      <rect x="11.4" y="16.2" width="4.2" height="11.2" rx="0.6" fill="#d33eb8" />
      {/* Violet J/L center-bottom */}
      <rect x="15.6" y="17.8" width="4.2" height="10.2" rx="0.6" fill="#5e61e8" />
      <rect x="15.6" y="23.8" width="10" height="4.2" rx="0.6" fill="#4f52db" />
      {/* Teal right block */}
      <rect x="21.4" y="13" width="9.8" height="4.2" rx="0.6" fill="#1b9bb0" />
      <rect x="27" y="17.2" width="4.2" height="6.2" rx="0.6" fill="#128294" />
    </svg>
  );
}

interface GameState {
  board: Array<Array<PieceType | null>>;
  current: { type: PieceType; rot: number; x: number; y: number };
  queue: PieceType[];
  hold: PieceType | null;
  canHold: boolean;
  score: number;
  lines: number;
  gameOver: boolean;
}

function createInitialState(): GameState {
  let queue = [...shuffleBag(), ...shuffleBag()];
  const first = queue.shift()!;
  return {
    board: createEmptyBoard(),
    current: { type: first, rot: 0, x: getSpawnX(first), y: -1 },
    queue,
    hold: null,
    canHold: true,
    score: 0,
    lines: 0,
    gameOver: false,
  };
}

export function TetrIoModal({ onClose }: TetrIoModalProps) {
  const [game, setGame] = useState<GameState>(() => createInitialState());

  const ensureQueue = (q: PieceType[]): PieceType[] => {
    const next = [...q];
    while (next.length < 7) {
      next.push(...shuffleBag());
    }
    return next;
  };

  const lockAndSpawn = useCallback((state: GameState, lockedY: number): GameState => {
    const board = state.board.map((row) => [...row]);
    const m = getMatrix(state.current.type, state.current.rot);
    let toppedOut = false;

    for (let r = 0; r < m.length; r++) {
      for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const ny = lockedY + r;
        const nx = state.current.x + c;
        if (ny < 0) {
          toppedOut = true;
        } else if (ny < BOARD_H && nx >= 0 && nx < BOARD_W) {
          board[ny][nx] = state.current.type;
        }
      }
    }

    // Clear completed rows
    const kept = board.filter((row) => row.some((cell) => cell === null));
    const cleared = BOARD_H - kept.length;
    while (kept.length < BOARD_H) {
      kept.unshift(Array<PieceType | null>(BOARD_W).fill(null));
    }

    const linePoints = [0, 100, 300, 500, 800][cleared] ?? 0;
    const nextQueue = ensureQueue(state.queue);
    const nextType = nextQueue.shift()!;
    const spawnX = getSpawnX(nextType);
    const spawnY = -1;
    const hitOnSpawn = collides(kept, nextType, 0, spawnX, spawnY);

    return {
      board: kept,
      current: { type: nextType, rot: 0, x: spawnX, y: spawnY },
      queue: nextQueue,
      hold: state.hold,
      canHold: true,
      score: state.score + linePoints,
      lines: state.lines + cleared,
      gameOver: toppedOut || hitOnSpawn,
    };
  }, []);

  const stepDown = useCallback(() => {
    setGame((prev) => {
      if (prev.gameOver) return prev;
      if (!collides(prev.board, prev.current.type, prev.current.rot, prev.current.x, prev.current.y + 1)) {
        return { ...prev, current: { ...prev.current, y: prev.current.y + 1 } };
      }
      return lockAndSpawn(prev, prev.current.y);
    });
  }, [lockAndSpawn]);

  const moveX = useCallback((dx: number) => {
    setGame((prev) => {
      if (prev.gameOver) return prev;
      if (!collides(prev.board, prev.current.type, prev.current.rot, prev.current.x + dx, prev.current.y)) {
        return { ...prev, current: { ...prev.current, x: prev.current.x + dx } };
      }
      return prev;
    });
  }, []);

  const rotate = useCallback((dir: 1 | -1) => {
    setGame((prev) => {
      if (prev.gameOver) return prev;
      const nextRot = (prev.current.rot + dir + 4) % 4;
      const kicks = [0, -1, 1, -2, 2];
      for (const kick of kicks) {
        if (!collides(prev.board, prev.current.type, nextRot, prev.current.x + kick, prev.current.y)) {
          return {
            ...prev,
            current: { ...prev.current, rot: nextRot, x: prev.current.x + kick },
          };
        }
      }
      return prev;
    });
  }, []);

  const hardDrop = useCallback(() => {
    sound.playClick();
    setGame((prev) => {
      if (prev.gameOver) return prev;
      let y = prev.current.y;
      while (!collides(prev.board, prev.current.type, prev.current.rot, prev.current.x, y + 1)) {
        y++;
      }
      const dist = Math.max(0, y - prev.current.y);
      const next = lockAndSpawn({ ...prev, score: prev.score + dist * 2 }, y);
      return next;
    });
  }, [lockAndSpawn]);

  const holdPiece = useCallback(() => {
    setGame((prev) => {
      if (prev.gameOver || !prev.canHold) return prev;
      const curType = prev.current.type;
      if (prev.hold === null) {
        const nextQueue = ensureQueue(prev.queue);
        const nextType = nextQueue.shift()!;
        return {
          ...prev,
          hold: curType,
          queue: nextQueue,
          current: { type: nextType, rot: 0, x: getSpawnX(nextType), y: -1 },
          canHold: false,
        };
      }
      const swapped = prev.hold;
      return {
        ...prev,
        hold: curType,
        current: { type: swapped, rot: 0, x: getSpawnX(swapped), y: -1 },
        canHold: false,
      };
    });
  }, []);

  const restart = () => {
    sound.playClick();
    setGame(createInitialState());
  };

  // Gravity loop speeds up slightly every 10 lines
  useEffect(() => {
    if (game.gameOver) return;
    const level = Math.floor(game.lines / 10);
    const intervalMs = Math.max(120, 680 - level * 55);
    const id = window.setInterval(stepDown, intervalMs);
    return () => window.clearInterval(id);
  }, [game.lines, game.gameOver, stepDown]);

  // Keyboard listener (capture phase so keys never leak to room movement)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        [
          'ArrowLeft',
          'ArrowRight',
          'ArrowDown',
          'ArrowUp',
          'Space',
          'KeyA',
          'KeyD',
          'KeyS',
          'KeyW',
          'KeyZ',
          'KeyX',
          'KeyC',
          'ShiftLeft',
          'ShiftRight',
        ].includes(e.code)
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveX(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') moveX(1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') stepDown();
      else if (e.code === 'ArrowUp' || e.code === 'KeyX' || e.code === 'KeyW') rotate(1);
      else if (e.code === 'KeyZ') rotate(-1);
      else if (e.code === 'Space') hardDrop();
      else if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') holdPiece();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [moveX, stepDown, rotate, hardDrop, holdPiece]);

  // Compute ghost Y
  let ghostY = game.current.y;
  while (
    !collides(game.board, game.current.type, game.current.rot, game.current.x, ghostY + 1)
  ) {
    ghostY++;
  }

  // Merge active piece + ghost into render cells
  const activeMap = new Map<string, PieceType>();
  const ghostSet = new Set<string>();
  const curMat = getMatrix(game.current.type, game.current.rot);
  for (let r = 0; r < curMat.length; r++) {
    for (let c = 0; c < curMat[r].length; c++) {
      if (!curMat[r][c]) continue;
      const ax = game.current.x + c;
      const ay = game.current.y + r;
      const gy = ghostY + r;
      if (gy >= 0 && gy < BOARD_H && ax >= 0 && ax < BOARD_W) {
        ghostSet.add(`${gy},${ax}`);
      }
      if (ay >= 0 && ay < BOARD_H && ax >= 0 && ax < BOARD_W) {
        activeMap.set(`${ay},${ax}`, game.current.type);
      }
    }
  }

  const linesGoal = 40;
  const remaining = Math.max(0, linesGoal - game.lines);
  const progressPct = Math.min(100, (game.lines / linesGoal) * 100);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="animate-fade-up absolute inset-x-3 top-3 bottom-14 z-20 mx-auto flex max-w-4xl flex-col overflow-hidden rounded-[10px] border border-white/15 bg-[#0e0b10] text-white shadow-[0_24px_60px_rgba(0,0,0,0.82)] sm:inset-x-6 sm:top-4 sm:bottom-15"
    >
      {/* Windows 11 Dark Title Bar (flush buttons) */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-white/10 bg-[#18141c] pl-3 text-[11.5px] text-[#e0dce6]">
        <div className="flex items-center gap-2 font-medium">
          <TetrIoIcon className="h-4 w-4" />
          <span>TETR.IO — 40 LINES</span>
        </div>
        <div className="flex h-full items-stretch self-stretch">
          <button
            type="button"
            onClick={onClose}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#b8b4c2] hover:bg-white/10 hover:text-white"
            aria-label="Minimize"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sound.playClick()}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#b8b4c2] hover:bg-white/10 hover:text-white"
            aria-label="Maximize"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#b8b4c2] hover:bg-[#c42b1c] hover:text-white"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Deep blue TETR.IO stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-3">
        {/* Clean deep blue atmospheric gradient backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 25%, #1d4e89 0%, #102a4e 42%, #09172c 78%, #050b16 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 80%, rgba(56, 189, 248, 0.14) 0%, transparent 45%), radial-gradient(circle at 82% 72%, rgba(99, 102, 241, 0.16) 0%, transparent 48%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25"
        />

        {/* Board layout: HOLD left | Matrix center | Orange meter | NEXT queue right */}
        <div className="relative z-10 flex items-start gap-0 select-none">
          {/* HOLD box */}
          <div className="flex w-[86px] flex-col border-2 border-r-0 border-white bg-black/92">
            <div className="bg-white px-2 py-0.5 text-[11px] font-black tracking-wider text-black">
              HOLD
            </div>
            <div className="flex h-[74px] items-center justify-center">
              {game.hold ? (
                <div className={game.canHold ? '' : 'opacity-40'}>
                  <MiniPiece type={game.hold} cellSize={13} />
                </div>
              ) : null}
            </div>
            <div className="border-t border-white/15 px-2 py-1.5 text-[9.5px] leading-relaxed text-white/55">
              <div>←/→ Move</div>
              <div>↑ / Z Rotate</div>
              <div>↓ Soft drop</div>
              <div>Space Drop</div>
              <div>C Hold</div>
            </div>
          </div>

          {/* Center 10x20 Matrix + score readout */}
          <div className="flex flex-col items-center">
            <div className="relative flex border-2 border-white bg-black/95 shadow-[0_0_30px_rgba(0,0,0,0.75)]">
              <div className="grid grid-cols-10">
                {game.board.flatMap((row, r) =>
                  row.map((cell, c) => {
                    const key = `${r},${c}`;
                    const activeType = activeMap.get(key);
                    if (activeType) {
                      return <MinoCell key={key} type={activeType} size={19} />;
                    }
                    if (cell) {
                      return <MinoCell key={key} type={cell} size={19} />;
                    }
                    if (ghostSet.has(key)) {
                      return <MinoCell key={key} type={game.current.type} size={19} ghost />;
                    }
                    return (
                      <div
                        key={key}
                        className="box-border border border-white/[0.045]"
                        style={{ width: 19, height: 19 }}
                      />
                    );
                  })
                )}
              </div>

              {/* Vertical orange sprint bar */}
              <div className="relative w-2 border-l border-white/25 bg-[#120d10]">
                <div
                  className="absolute inset-x-0 bottom-0 bg-[#d86920] transition-[height] duration-200"
                  style={{ height: `${progressPct}%` }}
                />
              </div>

              {/* Game Over / Sprint Clear overlay */}
              {(game.gameOver || remaining === 0) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/82 p-4 text-center">
                  <p className="font-mono-ui text-lg font-black tracking-wider text-white uppercase">
                    {remaining === 0 ? '40 Lines Clear!' : 'Top Out'}
                  </p>
                  <p className="mt-1 font-mono-ui text-xs text-white/75">
                    Score: {game.score.toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={restart}
                    className="mt-4 flex cursor-pointer items-center gap-1.5 rounded bg-white px-4 py-1.5 text-xs font-bold text-black hover:bg-white/90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Play Again</span>
                  </button>
                </div>
              )}
            </div>

            {/* Score and remaining lines counter */}
            <div className="mt-1.5 text-center leading-none">
              <p className="font-mono-ui text-[11px] font-semibold tracking-wider text-white/90">
                {game.score.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[24px] font-black tracking-tight text-white">
                {remaining}
              </p>
            </div>
          </div>

          {/* NEXT queue (5 pieces) */}
          <div className="flex w-[86px] flex-col border-2 border-l-0 border-white bg-black/92">
            <div className="bg-white px-2 py-0.5 text-[11px] font-black tracking-wider text-black">
              NEXT
            </div>
            <div className="flex flex-col items-center gap-3 py-3">
              {game.queue.slice(0, 5).map((type, idx) => (
                <div key={`${type}-${idx}`} className="flex h-[34px] items-center justify-center">
                  <MiniPiece type={type} cellSize={12} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
