import {
  Atom,
  BookOpen,
  Brain,
  Code2,
  Cpu,
  FlaskConical,
  Gamepad2,
  Github,
  Globe,
  Instagram,
  Languages,
  Lightbulb,
  Link as LinkIcon,
  Linkedin,
  Mail,
  Microscope,
  Music,
  Palette,
  PenTool,
  Rocket,
  Search,
  Send,
  Shield,
  Sigma,
  Telescope,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { SocialPlatformType } from '../../types/portfolio';

export const INTEREST_ICONS: Record<string, LucideIcon> = {
  Cpu,
  Brain,
  Shield,
  Sigma,
  BookOpen,
  Telescope,
  Languages,
  Search,
  Code2,
  Atom,
  FlaskConical,
  Microscope,
  Globe,
  Rocket,
  Lightbulb,
  Music,
  Palette,
  PenTool,
  Gamepad2,
  Trophy,
};

export const INTEREST_ICON_NAMES = Object.keys(INTEREST_ICONS);

export function getInterestIcon(name: string): LucideIcon {
  return INTEREST_ICONS[name] ?? Lightbulb;
}

export const SOCIAL_ICONS: Record<SocialPlatformType, LucideIcon> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Telegram: Send,
  Email: Mail,
  Instagram: Instagram,
  Other: LinkIcon,
};

/** Email uchun "mailto:" ni avtomatik qo'shadi, boshqa havolalarga https qo'shadi. */
export function normalizeSocialUrl(platform: SocialPlatformType, url: string): string {
  const trimmed = url.trim();
  if (platform === 'Email') {
    const email = trimmed.replace(/^mailto:/i, '').replace(/^https?:\/\//i, '');
    return `mailto:${email}`;
  }
  if (!/^https?:\/\//i.test(trimmed) && trimmed) return `https://${trimmed}`;
  return trimmed;
}
