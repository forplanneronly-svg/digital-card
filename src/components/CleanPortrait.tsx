import { ASSETS } from '../game/assets';
import type { HelmutExpression } from '../game/types';

export function getHelmutPortraitUrl(expression?: HelmutExpression): string {
  switch (expression) {
    case 'determined':
      return ASSETS.portraitHelmutDetermined;
    case 'shocked':
      return ASSETS.portraitHelmutShocked;
    case 'annoyed':
      return ASSETS.portraitHelmutAnnoyed;
    case 'happy':
      return ASSETS.portraitHelmutHappy;
    case 'excited':
      return ASSETS.portraitHelmutExcited;
    case 'smirk':
      return ASSETS.portraitHelmutSmirk;
    case 'thinking':
      return ASSETS.portraitHelmutThinking;
    case 'sleepy':
    case 'neutral':
    case 'laptop':
    default:
      return ASSETS.portraitHelmutNeutral;
  }
}

export function getKarinaPhonePortraitUrl(): string {
  return ASSETS.portraitKarinaHumanShocked;
}

interface CleanPortraitProps {
  src: string;
  alt: string;
  className?: string;
}

export function CleanPortrait({ src, alt, className = '' }: CleanPortraitProps) {
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`block bg-[#f4e7d3] object-cover object-top ${className}`}
    />
  );
}
