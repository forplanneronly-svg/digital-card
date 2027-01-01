import { useEffect, useMemo, useState } from 'react';
import { sound } from '../game/audio';
import type {
  DialogueChoice,
  DialogueNode,
  HelmutExpression,
} from '../game/types';
import {
  CleanPortrait,
  getHelmutPortraitUrl,
} from './CleanPortrait';

interface DialogueBoxProps {
  node: DialogueNode;
  onSelectChoice: (choice: DialogueChoice) => void;
  onAdvance: () => void;
}

export function DialogueBox({
  node,
  onSelectChoice,
  onAdvance,
}: DialogueBoxProps) {
  const [typedLen, setTypedLen] = useState(0);

  useEffect(() => {
    setTypedLen(0);
  }, [node.id]);

  const isTyping = typedLen < node.text.length;

  useEffect(() => {
    if (!isTyping) return;
    const timer = window.setTimeout(() => {
      setTypedLen((n) => {
        const next = Math.min(node.text.length, n + 1);
        const ch = node.text[next - 1];
        if (ch && /[a-zA-Z0-9]/.test(ch)) {
          sound.playVoiceBlip(node.speaker);
        }
        return next;
      });
    }, 18);
    return () => window.clearTimeout(timer);
  }, [isTyping, typedLen, node.text, node.speaker]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        if (isTyping) {
          setTypedLen(node.text.length);
        } else if (!node.choices || node.choices.length === 0) {
          sound.playClick();
          onAdvance();
        }
      } else if (!isTyping && node.choices) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < node.choices.length) {
          e.preventDefault();
          sound.playClick();
          onSelectChoice(node.choices[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTyping, node, onAdvance, onSelectChoice]);

  const portraitUrl = useMemo(() => {
    if (node.speaker === 'helmut') {
      return getHelmutPortraitUrl(node.expression as HelmutExpression);
    }
    return null;
  }, [node.speaker, node.expression]);

  return (
    <div className="absolute inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <div className="dialog-panel animate-fade-up flex w-full max-w-3xl flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:p-5">
        {portraitUrl && (
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-[#2b1e19] bg-[#f4e7d3] shadow-sm sm:h-28 sm:w-28">
            <CleanPortrait
              src={portraitUrl}
              alt={node.speakerName}
              className="h-full w-full"
            />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="font-display text-2xl font-bold leading-none tracking-wide text-[#241915]">
                {node.speakerName}
              </span>
            </div>

            <p
              onClick={() => {
                if (isTyping) setTypedLen(node.text.length);
              }}
              className="mt-1.5 min-h-[44px] cursor-pointer text-sm font-medium leading-relaxed text-[#382923] sm:text-base"
            >
              {node.text.slice(0, typedLen)}
            </p>
          </div>

          <div className="mt-3">
            {isTyping ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setTypedLen(node.text.length)}
                  className="cursor-pointer text-xs font-medium text-[#755e4c] hover:text-[#241915]"
                >
                  Skip
                </button>
              </div>
            ) : node.choices && node.choices.length > 0 ? (
              <div className="flex flex-col gap-2">
                {node.choices.map((choice, idx) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onSelectChoice(choice);
                    }}
                    className="dialog-choice flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2 text-left text-sm font-semibold"
                  >
                    <span className="font-mono-ui flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#2b1e19]/40 bg-white/80 text-[11px] font-bold text-[#3a546e]">
                      {idx + 1}
                    </span>
                    <span>{choice.label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onAdvance();
                  }}
                  className="dialog-btn-primary cursor-pointer rounded-lg px-6 py-1.5 text-sm font-bold"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
