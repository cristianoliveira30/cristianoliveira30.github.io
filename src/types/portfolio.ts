import type { Diagram } from '@/data/diagrams'
import type { Locale, MessageKey } from '@/i18n/messages'

export type Localized = Record<Locale, string>

export interface NavigationItem {
  labelKey: MessageKey
  href: `#${string}`
}

export interface EngineeringPrinciple {
  titleKey: MessageKey
  descriptionKey: MessageKey
}

/** A skills block: the tools plus the practices and decisions behind them. */
export interface CapabilityBlock {
  id: string
  icon: 'architecture' | 'server' | 'gauge' | 'browser' | 'desktop' | 'ai' | 'cloud' | 'shield'
  accent: 'blue' | 'purple' | 'emerald' | 'amber'
  /** Grid footprint on large screens. */
  size: 'wide' | 'tall' | 'normal'
  title: Localized
  summary: Localized
  tools: string[]
  practices: Localized[]
  /** Where it was applied (project names). */
  appliedIn?: string[]
}

export interface SkillGroup {
  titleKey: MessageKey
  statusKey?: MessageKey
  descriptionKey: MessageKey
  skills: string[]
  icon: 'server' | 'browser' | 'desktop' | 'tools' | 'ai'
  accent: 'blue' | 'purple' | 'emerald'
}

export interface ProjectImage {
  src: ImageMetadata
  altKey: MessageKey
  mobile?: ProjectImage
}

export interface Project {
  slug: string
  titleKey: MessageKey
  statusKey?: MessageKey
  descriptionKey: MessageKey
  technologies: string[]
  highlightKeys: MessageKey[]
  /** Screenshot, or an interactive diagram for back-end work without a UI to show. */
  image?: ProjectImage
  diagram?: { data: Diagram; altKey: MessageKey }
  /** Headline numbers; `before` renders a before → after comparison. */
  metrics?: { value: string; before?: string; label: Localized }[]
  /** Panel background in the horizontal projects scroll. */
  color: string
  /** Highlight colour for numbers, chips and decorations on that panel. */
  accent: string
  /** Renders a branded mock around the image instead of a plain screenshot. */
  showcase?: 'tudo'
  codeUrl?: string
  demoUrl?: string
  /** Extra live links (a project that runs several sites). */
  links?: { label: string; url: string }[]
  linkNoteKey?: MessageKey
}

export interface ExperienceItem {
  id: string
  roleKey: MessageKey
  org?: string
  periodKey: MessageKey
  bulletKeys: MessageKey[]
}
