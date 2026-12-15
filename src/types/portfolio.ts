import type { LocalizedText } from './i18n';

export interface BaseEntity {
  id: string;
  isPublished: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProfileHighlight {
  id: string;
  label: LocalizedText;
  value: LocalizedText;
}

/** Bosh sahifadagi asosiy faktlar: masalan "7.5" — "IELTS Academic" */
export interface KeyFact {
  id: string;
  value: string;
  label: LocalizedText;
}

export interface ProfileData {
  fullName: LocalizedText;
  headline: LocalizedText;
  shortBio: LocalizedText;
  fullBiography: LocalizedText;
  academicJourney: LocalizedText;
  personalPhilosophy: LocalizedText;
  futureAmbitions: LocalizedText;
  location: LocalizedText;
  avatarUrl: string;
  featuredHighlights: ProfileHighlight[];
  keyFacts?: KeyFact[];
  updatedAt?: string;
}

export interface EducationItem extends BaseEntity {
  institution: LocalizedText;
  degreeOrProgram: LocalizedText;
  fieldOfStudy: LocalizedText;
  location: LocalizedText;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  gradeOrGpa?: string;
  description: LocalizedText;
  milestones: LocalizedText[];
}

export type ProjectCategory =
  | 'Computer Science'
  | 'Machine Learning'
  | 'Cybersecurity'
  | 'Software Engineering'
  | 'Research';

export interface ProjectItem extends BaseEntity {
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  category: ProjectCategory;
  technologies: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  thumbnailUrl?: string;
  featured: boolean;
}

export type AchievementCategory =
  | 'Olympiad'
  | 'Competition'
  | 'Academic Award'
  | 'Honor & Recognition';

export interface AchievementItem extends BaseEntity {
  title: LocalizedText;
  issuerOrEvent: LocalizedText;
  category: AchievementCategory;
  date: string;
  distinction: LocalizedText;
  description: LocalizedText;
  imageUrl?: string;
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Frameworks & Tools'
  | 'Technical Competencies'
  | 'Academic Skills'
  | 'Language Proficiency';

export interface SkillItem extends BaseEntity {
  name: LocalizedText;
  category: SkillCategory;
  proficiencyLabel: LocalizedText;
  /** 0–100. Bo'sh bo'lsa, daraja nomidan avtomatik hisoblanadi. */
  level?: number;
}

export interface CertificateItem extends BaseEntity {
  originalTitle: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  imageUrl: string;
  pdfUrl?: string;
  localizedDescription?: LocalizedText;
}

export interface InterestItem extends BaseEntity {
  title: LocalizedText;
  iconName: string;
  summary: LocalizedText;
  focusTopics: LocalizedText[];
}

export type SocialPlatformType =
  | 'GitHub'
  | 'LinkedIn'
  | 'Telegram'
  | 'Email'
  | 'Instagram'
  | 'Other';

export interface SocialLinkItem extends BaseEntity {
  platform: SocialPlatformType;
  label: LocalizedText;
  displayHandle: string;
  url: string;
}

export interface GalleryItem extends BaseEntity {
  imageUrl: string;
  caption: LocalizedText;
  date?: string;
}

export interface PortfolioDataBundle {
  profile: ProfileData;
  education: EducationItem[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  skills: SkillItem[];
  certificates: CertificateItem[];
  interests: InterestItem[];
  socialLinks: SocialLinkItem[];
  gallery: GalleryItem[];
}

export type CollectionKey = Exclude<keyof PortfolioDataBundle, 'profile'>;
export type AnyCollectionKey = keyof PortfolioDataBundle;
