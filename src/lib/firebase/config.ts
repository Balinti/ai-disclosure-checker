export const firebaseConfig = {
  apiKey: "AIzaSyBS-ivqeT1Dj20xEQl2oUMsKsGnkBItv_I",
  authDomain: "therobots-io.firebaseapp.com",
  projectId: "therobots-io",
  storageBucket: "therobots-io.firebasestorage.app",
  messagingSenderId: "664502781350",
  appId: "1:664502781350:web:cbb1e91fe5216252707b67"
};

export const APP_SLUG = 'ai-disclosure-checker';

export const COLLECTIONS = {
  logins: 'logins',
  users: 'users',
  ratings: 'ratings',
  feedback: 'feedback',
  intakes: `apps/${APP_SLUG}/intakes`,
  auditEvents: `apps/${APP_SLUG}/audit_events`,
  policyRules: `apps/${APP_SLUG}/policy_rules`,
  subscriptions: `apps/${APP_SLUG}/subscriptions`,
  usageCounters: `apps/${APP_SLUG}/usage_counters`,
  templates: `apps/${APP_SLUG}/templates`,
  drills: `apps/${APP_SLUG}/drills`,
  drillProgress: `apps/${APP_SLUG}/progress`,
  workspaces: `apps/${APP_SLUG}/workspaces`,
  workspaceMembers: `apps/${APP_SLUG}/workspace_members`,
  invites: `apps/${APP_SLUG}/invites`,
  approvals: `apps/${APP_SLUG}/approvals`,
  evidence: `apps/${APP_SLUG}/evidence`,
};
