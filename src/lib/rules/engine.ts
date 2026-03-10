import { Intake, PlatformOutput, IntakeOutputs, Platform, ChecklistItem, RiskFlag } from '@/lib/localStore';

export const RULE_VERSION = '1.0.0';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function buildCaptionShort(intake: Intake, _platform: Platform): string {
  const { aiUsage, sensitiveCategories } = intake;
  const parts: string[] = [];

  if (aiUsage.aiVoice) parts.push('AI-generated voice');
  if (aiUsage.aiGeneratedVisuals) parts.push('AI-generated visuals');
  if (aiUsage.aiUpscalingEnhancement) parts.push('AI-enhanced footage');
  if (aiUsage.syntheticReenactment) parts.push('AI synthetic reenactment');
  if (aiUsage.subtitlesTranslation) parts.push('AI translation');
  if (aiUsage.faceVoiceCloningImpersonation) parts.push('AI voice/face cloning');

  if (parts.length === 0) return 'No AI content detected in this submission.';

  const disclosure = `[AI Disclosure: This content uses ${parts.join(', ')}.]`;

  if (sensitiveCategories.electionsPolitics) {
    return `${disclosure} This content discusses electoral/political topics.`;
  }
  return disclosure;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function buildCaptionLong(intake: Intake, _platform: Platform): string {
  const { aiUsage, sensitiveCategories } = intake;
  const lines: string[] = ['── AI Content Disclosure ──'];

  if (aiUsage.aiVoice) lines.push('Voice: AI-generated or AI-cloned voice narration');
  if (aiUsage.aiGeneratedVisuals) lines.push('Visuals: AI-generated images or video sequences');
  if (aiUsage.aiUpscalingEnhancement) lines.push('Enhancement: AI upscaling/color grading applied');
  if (aiUsage.syntheticReenactment) lines.push('Reenactment: AI-generated synthetic reenactment footage');
  if (aiUsage.subtitlesTranslation) lines.push('Subtitles/Translation: AI-assisted');
  if (aiUsage.faceVoiceCloningImpersonation) lines.push('WARNING: AI face or voice cloning/impersonation used');

  if (aiUsage.toolsUsed.length > 0) {
    lines.push(`Tools used: ${aiUsage.toolsUsed.join(', ')}`);
  }
  if (aiUsage.notes) lines.push(`Notes: ${aiUsage.notes}`);

  if (sensitiveCategories.electionsPolitics) lines.push('Topic: Electoral/political content');
  if (sensitiveCategories.medicalHealth) lines.push('Topic: Medical/health information – consult a professional');
  if (sensitiveCategories.finance) lines.push('Topic: Financial information – not financial advice');
  if (sensitiveCategories.minors) lines.push('Topic: Content featuring minors');

  if (lines.length === 1) lines.push('No AI modifications detected for this submission.');

  lines.push('──────────────────────────');
  return lines.join('\n');
}

function buildLabelGuidance(intake: Intake, platform: Platform): string[] {
  const { aiUsage, sensitiveCategories } = intake;
  const guidance: string[] = [];

  if (platform === 'youtube') {
    if (aiUsage.aiGeneratedVisuals || aiUsage.aiVoice || aiUsage.syntheticReenactment || aiUsage.faceVoiceCloningImpersonation) {
      guidance.push('Enable "Altered or synthetic content" label in YouTube Studio → Video details → More options → Content declaration');
    }
    if (sensitiveCategories.electionsPolitics) {
      guidance.push('YouTube may auto-apply election integrity labels; do not suppress');
    }
    if (sensitiveCategories.medicalHealth) {
      guidance.push('Add "Contains health information" note in description; consider age restriction if showing procedures');
    }
  }

  if (platform === 'tiktok') {
    if (aiUsage.aiGeneratedVisuals || aiUsage.aiVoice || aiUsage.syntheticReenactment) {
      guidance.push('Enable "AI-generated content" label during upload (Post → Label → AI-generated)');
    }
    if (sensitiveCategories.electionsPolitics) {
      guidance.push('TikTok requires AIGC label for AI political content; confirm in upload flow');
    }
  }

  if (platform === 'instagram') {
    if (aiUsage.aiGeneratedVisuals || aiUsage.aiVoice || aiUsage.faceVoiceCloningImpersonation) {
      guidance.push('Select "Add label" → "AI info" in Advanced Settings before posting');
    }
    if (sensitiveCategories.electionsPolitics) {
      guidance.push('Meta requires disclosure for AI-generated political ads/content; verify in Ads Manager if applicable');
    }
  }

  if (platform === 'x') {
    if (aiUsage.aiGeneratedVisuals || aiUsage.aiVoice || aiUsage.faceVoiceCloningImpersonation) {
      guidance.push('Add [AI-Generated] or [Synthetic Media] tag to caption text; X does not have a native toggle yet as of 2025');
    }
    if (aiUsage.faceVoiceCloningImpersonation) {
      guidance.push('X policy: synthetic impersonation of public figures may violate ToS; add explicit disclaimer');
    }
  }

  if (guidance.length === 0) {
    guidance.push('No specific platform label required for this usage profile');
  }

  return guidance;
}

function buildChecklist(intake: Intake, platform: Platform): ChecklistItem[] {
  const { aiUsage, sensitiveCategories } = intake;
  const items: ChecklistItem[] = [];
  let n = 1;

  const add = (text: string) => items.push({ id: `${platform}_${n++}`, text, attested: false });

  add('Caption disclosure text added to post/description');
  if (platform === 'youtube' && (aiUsage.aiGeneratedVisuals || aiUsage.aiVoice)) {
    add('YouTube "Altered or synthetic content" label enabled in Studio');
  }
  if (platform === 'tiktok' && (aiUsage.aiGeneratedVisuals || aiUsage.aiVoice)) {
    add('TikTok AI-generated content label selected during upload');
  }
  if (platform === 'instagram' && aiUsage.aiGeneratedVisuals) {
    add('Instagram "AI info" label added in Advanced Settings');
  }
  if (aiUsage.faceVoiceCloningImpersonation) {
    add('Explicit impersonation/cloning disclaimer visible in content or caption');
  }
  if (sensitiveCategories.electionsPolitics) {
    add('Election content reviewed for applicable jurisdiction disclosure rules');
    add('No deceptive AI voter suppression or candidate misrepresentation');
  }
  if (sensitiveCategories.medicalHealth) {
    add('Medical/health claims reviewed; "not professional advice" disclaimer present');
  }
  if (sensitiveCategories.finance) {
    add('"Not financial advice" disclaimer included');
  }
  if (sensitiveCategories.minors) {
    add('Parental consent obtained for minors appearing in content');
    add('Content complies with platform rules for content featuring minors');
  }
  add('Final review completed; ready to publish');

  return items;
}

function buildRiskFlags(intake: Intake, platform: Platform): RiskFlag[] {
  const { aiUsage, sensitiveCategories } = intake;
  const flags: RiskFlag[] = [];

  if (aiUsage.faceVoiceCloningImpersonation && sensitiveCategories.electionsPolitics) {
    flags.push({
      level: 'critical',
      message: 'AI face/voice cloning of political figures is high-risk',
      suggestion: 'Add highly visible disclaimer: "This is a synthetic/AI-generated likeness. Not a real statement by [Name]."',
    });
  }

  if (aiUsage.syntheticReenactment && sensitiveCategories.armedConflict) {
    flags.push({
      level: 'critical',
      message: 'Synthetic reenactment of armed conflict may spread misinformation',
      suggestion: 'Add: "This is a simulated/AI-reconstructed depiction. Not verified footage." at start and end of content.',
    });
  }

  if (aiUsage.aiGeneratedVisuals && sensitiveCategories.medicalHealth) {
    flags.push({
      level: 'warning',
      message: 'AI-generated medical visuals risk misleading viewers',
      suggestion: 'Label each AI visual individually. Add: "Visuals are AI-generated illustrations, not medical photography."',
    });
  }

  if (aiUsage.aiVoice && sensitiveCategories.finance) {
    flags.push({
      level: 'warning',
      message: 'AI voice delivering financial content may reduce perceived accountability',
      suggestion: 'Display on-screen text: "AI-narrated content. Verify all figures with qualified financial advisors."',
    });
  }

  if (aiUsage.faceVoiceCloningImpersonation && sensitiveCategories.minors) {
    flags.push({
      level: 'critical',
      message: 'AI cloning involving minors is legally and ethically high-risk',
      suggestion: 'Do not use AI face/voice cloning for minors without explicit legal guardian consent and platform approval.',
    });
  }

  if (platform === 'tiktok' && aiUsage.syntheticReenactment) {
    flags.push({
      level: 'warning',
      message: 'TikTok has strict enforcement on synthetic reenactments involving real events',
      suggestion: 'Use text overlay throughout: "AI Reenactment – Dramatization Only"',
    });
  }

  return flags;
}

export function evaluateIntake(intake: Intake): IntakeOutputs {
  const platformOutputs: Partial<Record<Platform, PlatformOutput>> = {};

  for (const platform of intake.platforms) {
    platformOutputs[platform] = {
      captionShort: buildCaptionShort(intake, platform),
      captionLong: buildCaptionLong(intake, platform),
      labelGuidance: buildLabelGuidance(intake, platform),
      checklist: buildChecklist(intake, platform),
      riskFlags: buildRiskFlags(intake, platform),
    };
  }

  return {
    ruleVersion: RULE_VERSION,
    generatedAt: new Date().toISOString(),
    platforms: platformOutputs as Record<Platform, PlatformOutput>,
  };
}
