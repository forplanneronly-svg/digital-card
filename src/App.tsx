import { useCallback, useEffect, useState } from 'react';
import { ComputerModal } from './components/ComputerModal';
import { DeviceBrowserGate } from './components/DeviceBrowserGate';
import { DialogueBox } from './components/DialogueBox';
import { FireworksFinale } from './components/FireworksFinale';
import { GameHud } from './components/GameHud';
import { PrologueScene } from './components/PrologueScene';
import { RoomCanvas } from './components/RoomCanvas';
import { TitleScreen } from './components/TitleScreen';
import { sound } from './game/audio';
import { musicPlayer } from './game/musicPlayer';
import { ROOM_DIALOGUES } from './game/roomData';
import { DEFAULT_SAVE_STATE, loadSave, writeSave } from './game/storage';
import type { DialogueChoice, InteractableDef, SaveState } from './game/types';

export default function App() {
  const [save, setSave] = useState<SaveState>(() => {
    const existing = loadSave();
    if (existing) {
      sound.setMuted(Boolean(existing.muted));
      musicPlayer.setMuted(Boolean(existing.muted));
      // Always open on the title screen after a reload while preserving progress
      return existing;
    }
    return { ...DEFAULT_SAVE_STATE };
  });

  const [view, setView] = useState<'title' | 'prologue' | 'room'>('title');
  const [activeDialogueId, setActiveDialogueId] = useState<string | null>(null);
  const [computerOpen, setComputerOpen] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; nonce: number } | null>(null);

  useEffect(() => {
    if (save.prologueDone || save.inspectedIds.length > 0) {
      writeSave(save);
    }
  }, [save]);

  const showBubble = useCallback((text: string) => {
    setBubble({ text, nonce: Date.now() + Math.random() });
  }, []);

  const mergeFlags = useCallback((setFlags?: Record<string, boolean | string>) => {
    if (!setFlags) return;
    setSave((prev) => ({
      ...prev,
      flags: { ...prev.flags, ...setFlags },
    }));
  }, []);

  const handleStartNew = () => {
    setSave({ ...DEFAULT_SAVE_STATE, muted: save.muted });
    setActiveDialogueId(null);
    setComputerOpen(false);
    setLetterOpened(false);
    setShowFireworks(false);
    setBubble(null);
    musicPlayer.stop();
    setView('prologue');
  };

  const handlePrologueComplete = () => {
    setSave((prev) => ({ ...prev, prologueDone: true }));
    setView('room');
  };

  const handleInteract = useCallback((item: InteractableDef) => {
    setSave((prev) => ({
      ...prev,
      flags:
        item.id === 'computer'
          ? { ...prev.flags, checkedComputer: true }
          : prev.flags,
      inspectedIds: prev.inspectedIds.includes(item.id)
        ? prev.inspectedIds
        : [...prev.inspectedIds, item.id],
    }));

    if (item.id === 'computer' || item.action === 'open_computer') {
      sound.playPcOpen();
      setComputerOpen(true);
      return;
    }

    if (item.dialogueStartNodeId && ROOM_DIALOGUES[item.dialogueStartNodeId]) {
      sound.playClick();
      setActiveDialogueId(item.dialogueStartNodeId);
    }
  }, []);

  const handleSelectChoice = (choice: DialogueChoice) => {
    mergeFlags(choice.setFlags);

    if (choice.nextNodeId && ROOM_DIALOGUES[choice.nextNodeId]) {
      setActiveDialogueId(choice.nextNodeId);
    } else {
      setActiveDialogueId(null);
      if (choice.bubbleAfter) {
        showBubble(choice.bubbleAfter);
      }
    }
  };

  const handleAdvanceDialogue = () => {
    if (!activeDialogueId) return;
    const node = ROOM_DIALOGUES[activeDialogueId];
    if (!node) {
      setActiveDialogueId(null);
      return;
    }
    mergeFlags(node.setFlags);

    if (node.nextNodeId && ROOM_DIALOGUES[node.nextNodeId]) {
      setActiveDialogueId(node.nextNodeId);
    } else {
      setActiveDialogueId(null);
      if (node.bubbleAfter) {
        showBubble(node.bubbleAfter);
      }
    }
  };

  const handlePositionChange = useCallback((x: number, y: number) => {
    setSave((prev) => ({ ...prev, playerX: x, playerY: y }));
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !save.muted;
    sound.setMuted(nextMuted);
    musicPlayer.setMuted(nextMuted);
    setSave((prev) => ({ ...prev, muted: nextMuted }));
  };

  const handleLetterOpened = useCallback(() => {
    setLetterOpened(true);
  }, []);

  const handleCloseComputer = () => {
    setComputerOpen(false);
    if (letterOpened) {
      setShowFireworks(true);
    }
  };

  const handleExitGame = () => {
    musicPlayer.stop();
    setShowFireworks(false);
    setLetterOpened(false);
    setComputerOpen(false);
    setActiveDialogueId(null);
    setBubble(null);
    setView('title');
  };

  const activeNode = activeDialogueId ? ROOM_DIALOGUES[activeDialogueId] : null;

  return (
    <DeviceBrowserGate>
      <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#09080c]">
        <main className="relative h-full w-full max-h-[760px] max-w-[1320px] overflow-hidden bg-[#120c0b] shadow-[0_28px_90px_rgba(0,0,0,0.88)] xl:rounded-[14px] xl:border xl:border-white/10">
          {view === 'title' && <TitleScreen onContinue={handleStartNew} />}

          {view === 'prologue' && (
            <PrologueScene
              messages={DEFAULT_SAVE_STATE.messagesHistory}
              onComplete={handlePrologueComplete}
            />
          )}

          {view === 'room' && (
            <>
              <RoomCanvas
                initialX={save.playerX}
                initialY={save.playerY}
                paused={Boolean(activeNode || computerOpen || showFireworks)}
                inspectedIds={save.inspectedIds}
                bubbleText={bubble?.text || null}
                bubbleNonce={bubble?.nonce || 0}
                onPositionChange={handlePositionChange}
                onInteract={handleInteract}
              />

              <GameHud muted={save.muted} onToggleMute={handleToggleMute} />

              {activeNode && !showFireworks && (
                <DialogueBox
                  node={activeNode}
                  onSelectChoice={handleSelectChoice}
                  onAdvance={handleAdvanceDialogue}
                />
              )}

              {computerOpen && (
                <ComputerModal
                  messages={save.messagesHistory}
                  onClose={handleCloseComputer}
                  onLetterOpened={handleLetterOpened}
                />
              )}

              {showFireworks && <FireworksFinale onExit={handleExitGame} />}
            </>
          )}
        </main>
      </div>
    </DeviceBrowserGate>
  );
}
