import { v4 as uuidv4 } from 'uuid';

export interface AIUsage {
  aiVoice: boolean;
  aiGeneratedVisuals: boolean;
  aiUpscalingEnhancement: boolean;
  syntheticReenactment: boolean;
  subtitlesTranslation: boolean;
  faceVoiceCloningImpersonation: boolean;
  toolsUsed: string[];
  notes: string;
}

export interface SensitiveCategories {
  electionsPolitics: boolean;
  medicalHealth: boolean;
  armedConflict: boolean;
  finance: boolean;
  minors: boolean;
}

export type Platform = 'x' | 'youtube' | 'tiktok' | 'instagram';
export type Format = 'short' | 'long' | 'thread';
export type IntakeStatus = 'draft' | 'ready' | 'published';

export interface Intake {
  id: string;
  title: string;
  contentUrl: string;
  platforms: Platform[];
  format: Format;
  publishDate: string;
  aiUsage: AIUsage;
  sensitiveCategories: SensitiveCategories;
  status: IntakeStatus;
  createdAt: string;
  updatedAt: string;
  outputs?: IntakeOutputs;
}

export interface IntakeOutputs {
  ruleVersion: string;
  generatedAt: string;
  platforms: Record<Platform, PlatformOutput>;
}

export interface PlatformOutput {
  captionShort: string;
  captionLong: string;
  labelGuidance: string[];
  checklist: ChecklistItem[];
  riskFlags: RiskFlag[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  attested: boolean;
  attestedAt?: string;
}

export interface RiskFlag {
  level: 'info' | 'warning' | 'critical';
  message: string;
  suggestion: string;
}

export interface AuditEvent {
  id: string;
  intakeId: string;
  type: 'intake_created' | 'intake_updated' | 'output_generated' | 'checklist_attested' | 'exported_pdf';
  timestamp: string;
  ruleVersion?: string;
  details?: Record<string, unknown>;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  platforms: Platform[];
  format: Format;
  aiUsage: Partial<AIUsage>;
  sensitiveCategories: Partial<SensitiveCategories>;
  createdAt: string;
}

const KEYS = {
  intakes: 'aidcheck_intakes',
  auditEvents: 'aidcheck_audit',
  templates: 'aidcheck_templates',
  drillProgress: 'aidcheck_drills',
  usageMonth: 'aidcheck_usage_month',
  usageCount: 'aidcheck_usage_count',
};

function getAll<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch { return []; }
}

function saveAll<T>(key: string, items: T[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(items));
}

export const localStore = {
  // Intakes
  getIntakes: (): Intake[] => getAll<Intake>(KEYS.intakes),
  saveIntake: (intake: Intake) => {
    const all = getAll<Intake>(KEYS.intakes);
    const idx = all.findIndex(i => i.id === intake.id);
    if (idx >= 0) all[idx] = intake;
    else all.unshift(intake);
    saveAll(KEYS.intakes, all);
  },
  createIntake: (data: Partial<Intake>): Intake => {
    const intake: Intake = {
      id: uuidv4(),
      title: '',
      contentUrl: '',
      platforms: ['x'],
      format: 'short',
      publishDate: '',
      aiUsage: {
        aiVoice: false,
        aiGeneratedVisuals: false,
        aiUpscalingEnhancement: false,
        syntheticReenactment: false,
        subtitlesTranslation: false,
        faceVoiceCloningImpersonation: false,
        toolsUsed: [],
        notes: '',
      },
      sensitiveCategories: {
        electionsPolitics: false,
        medicalHealth: false,
        armedConflict: false,
        finance: false,
        minors: false,
      },
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data,
    };
    const all = getAll<Intake>(KEYS.intakes);
    all.unshift(intake);
    saveAll(KEYS.intakes, all);
    return intake;
  },
  getIntake: (id: string): Intake | null => {
    const all = getAll<Intake>(KEYS.intakes);
    return all.find(i => i.id === id) || null;
  },
  deleteIntake: (id: string) => {
    const all = getAll<Intake>(KEYS.intakes).filter(i => i.id !== id);
    saveAll(KEYS.intakes, all);
  },

  // Audit Events
  addAuditEvent: (event: Omit<AuditEvent, 'id' | 'timestamp'>) => {
    const all = getAll<AuditEvent>(KEYS.auditEvents);
    all.push({ ...event, id: uuidv4(), timestamp: new Date().toISOString() });
    if (all.length > 500) all.splice(0, all.length - 500);
    saveAll(KEYS.auditEvents, all);
  },
  getAuditEvents: (intakeId?: string): AuditEvent[] => {
    const all = getAll<AuditEvent>(KEYS.auditEvents);
    if (intakeId) return all.filter(e => e.intakeId === intakeId);
    return all;
  },

  // Templates
  getTemplates: (): Template[] => getAll<Template>(KEYS.templates),
  saveTemplate: (t: Template) => {
    const all = getAll<Template>(KEYS.templates);
    const idx = all.findIndex(x => x.id === t.id);
    if (idx >= 0) all[idx] = t;
    else all.unshift(t);
    saveAll(KEYS.templates, all);
  },
  createTemplate: (data: Partial<Template>): Template => {
    const t: Template = {
      id: uuidv4(),
      name: '',
      description: '',
      platforms: ['x'],
      format: 'short',
      aiUsage: {},
      sensitiveCategories: {},
      createdAt: new Date().toISOString(),
      ...data,
    };
    const all = getAll<Template>(KEYS.templates);
    all.unshift(t);
    saveAll(KEYS.templates, all);
    return t;
  },

  // Drill Progress
  getDrillProgress: (): Record<string, { score: number; completedAt: string }> => {
    if (typeof window === 'undefined') return {};
    try { return JSON.parse(localStorage.getItem(KEYS.drillProgress) || '{}'); } catch { return {}; }
  },
  saveDrillProgress: (drillId: string, score: number) => {
    const all = localStore.getDrillProgress();
    all[drillId] = { score, completedAt: new Date().toISOString() };
    if (typeof window !== 'undefined') localStorage.setItem(KEYS.drillProgress, JSON.stringify(all));
  },

  // Usage counting for free tier
  getMonthlyUsageCount: (): number => {
    if (typeof window === 'undefined') return 0;
    const month = new Date().toISOString().slice(0, 7);
    const storedMonth = localStorage.getItem(KEYS.usageMonth);
    if (storedMonth !== month) {
      localStorage.setItem(KEYS.usageMonth, month);
      localStorage.setItem(KEYS.usageCount, '0');
      return 0;
    }
    return parseInt(localStorage.getItem(KEYS.usageCount) || '0', 10);
  },
  incrementUsage: () => {
    if (typeof window === 'undefined') return;
    const count = localStore.getMonthlyUsageCount();
    localStorage.setItem(KEYS.usageCount, String(count + 1));
  },
  canCreateIntake: (): boolean => {
    return localStore.getMonthlyUsageCount() < 10;
  },
};
