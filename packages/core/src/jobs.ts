export const jobStatuses = ['rascunho', 'enviado', 'entrevista', 'recusado', 'oferta'] as const;
export type JobStatus = (typeof jobStatuses)[number];
export const jobStatusLabels: Record<JobStatus, string> = {
  rascunho: 'Rascunho',
  enviado: 'Enviado',
  entrevista: 'Entrevista',
  recusado: 'Recusado',
  oferta: 'Oferta',
};
export const defaultSubject = 'Candidatura — {{cargo}}';

export interface Job {
  id: number;
  company: string;
  role: string;
  recruiterName: string;
  recruiterEmail: string;
  /** Digits only, with country code (e.g. 5511999999999); used to open WhatsApp when there is no email. */
  recruiterPhone: string;
  jobUrl: string;
  source: string;
  /** Resume version (slug in content/cv) whose PDF and pitch are sent. */
  resumeId: string;
  subject: string;
  status: JobStatus;
  /** Overall fit score (0–100) from the cv-studio skill's evaluation; null when the job was not evaluated. */
  fitScore: number | null;
  notes: string;
  /** ISO date (YYYY-MM-DD) of the application; set on the first successful send. */
  appliedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export type JobInput = Omit<Job, 'id' | 'createdAt' | 'updatedAt'>;

export interface SentEmail {
  id: number;
  jobId: number;
  to: string;
  subject: string;
  body: string;
  resumeId: string;
  attachment: string;
  messageId: string | null;
  error: string | null;
  sentAt: string;
}

export const emailPattern = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]+$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const limits = {
  company: 200,
  role: 200,
  recruiterName: 200,
  recruiterEmail: 320,
  recruiterPhone: 30,
  jobUrl: 2000,
  source: 200,
  subject: 300,
  notes: 10000,
} as const;

export function emptyJob(resumeId = 'base'): JobInput {
  return {
    company: '',
    role: '',
    recruiterName: '',
    recruiterEmail: '',
    recruiterPhone: '',
    jobUrl: '',
    source: '',
    resumeId,
    subject: defaultSubject,
    status: 'rascunho',
    fitScore: null,
    notes: '',
    appliedAt: null,
  };
}

/** Validates a job sent by the UI or read from CSV; returns the normalized job or an error message. */
export function parseJob(value: unknown): JobInput | string {
  if (!value || typeof value !== 'object') return 'Vaga inválida.';
  const v = value as Record<string, unknown>;
  const job = emptyJob();
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const field = v[key] ?? '';
    if (typeof field !== 'string') return `Campo ${key} inválido.`;
    if (field.length > limits[key]) return `Campo ${key} acima de ${limits[key]} caracteres.`;
    job[key] = field.trim();
  }
  if (!job.role) return 'Informe o cargo.';
  if (job.recruiterEmail && !emailPattern.test(job.recruiterEmail)) return 'Email de quem recruta inválido.';
  if (job.recruiterPhone) {
    const digits = normalizePhone(job.recruiterPhone);
    if (digits.length < 10 || digits.length > 15) return 'Telefone de quem recruta inválido (use DDD e número).';
    job.recruiterPhone = digits;
  }
  if (job.jobUrl && !/^https?:\/\//i.test(job.jobUrl)) return 'O link da vaga deve começar com http:// ou https://.';
  if (!job.subject) job.subject = defaultSubject;
  const resumeId = v.resumeId ?? 'base';
  if (typeof resumeId !== 'string' || !slugPattern.test(resumeId)) return 'Versão do currículo inválida.';
  job.resumeId = resumeId;
  const status = v.status ?? 'rascunho';
  if (!jobStatuses.includes(status as JobStatus)) return 'Status inválido.';
  job.status = status as JobStatus;
  // Only a number or a string of digits counts; Number() would turn " ", true or "0x10" into a score.
  const fit = typeof v.fitScore === 'string' ? v.fitScore.trim() : (v.fitScore ?? null);
  const fitScore =
    fit === null || fit === ''
      ? null
      : typeof fit === 'number'
        ? fit
        : typeof fit === 'string' && /^\d+$/.test(fit)
          ? Number(fit)
          : Number.NaN;
  if (fitScore !== null && !(Number.isInteger(fitScore) && fitScore >= 0 && fitScore <= 100))
    return 'Nota de fit inválida (use um inteiro de 0 a 100).';
  job.fitScore = fitScore;
  const appliedAt = v.appliedAt || null;
  if (appliedAt !== null && (typeof appliedAt !== 'string' || !datePattern.test(appliedAt)))
    return 'Data de candidatura inválida (use AAAA-MM-DD).';
  job.appliedAt = appliedAt;
  return job;
}

export type FitVerdict = 'Forte' | 'Boa' | 'Moderada' | 'Fraca' | 'Ruim';

/** Verdict bands of the skill's fit evaluation (.agents/skills/cv-studio/references/evaluation.md). */
export function fitVerdict(score: number): FitVerdict {
  if (score >= 75) return 'Forte';
  if (score >= 60) return 'Boa';
  if (score >= 45) return 'Moderada';
  if (score >= 30) return 'Fraca';
  return 'Ruim';
}

export interface FunnelStage {
  label: string;
  count: number;
  /** Average fit score of the stage's jobs that have one; null when none has. */
  averageFit: number | null;
}

/**
 * Application funnel from each job's current status (there is no status history): applications are jobs sent or
 * past Rascunho, interviews are Entrevista and Oferta. A job rejected after an interview counts only as rejected.
 */
export function jobFunnel(jobs: Job[]) {
  const stage = (label: string, list: Job[]): FunnelStage => {
    const scores = list.flatMap((j) => (j.fitScore === null ? [] : [j.fitScore]));
    return {
      label,
      count: list.length,
      averageFit: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    };
  };
  const applied = jobs.filter((j) => j.appliedAt || j.status !== 'rascunho');
  const interviews = jobs.filter((j) => j.status === 'entrevista' || j.status === 'oferta');
  const offers = jobs.filter((j) => j.status === 'oferta');
  const rate = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : null);
  return {
    stages: [
      stage('Cadastradas', jobs),
      stage('Candidaturas', applied),
      stage('Entrevistas', interviews),
      stage('Ofertas', offers),
    ],
    rejected: stage(
      'Recusadas',
      jobs.filter((j) => j.status === 'recusado'),
    ),
    interviewRate: rate(interviews.length, applied.length),
    offerRate: rate(offers.length, interviews.length),
  };
}

/** Keeps only digits; a Brazilian number without country code (10 or 11 digits) gets 55. */
export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
}

/** WhatsApp Web link that opens a chat with the recruiter with the message already typed. */
export function whatsappUrl(phone: string, text: string) {
  return `https://web.whatsapp.com/send?phone=${normalizePhone(phone)}&text=${encodeURIComponent(text)}`;
}

/** "Cargo — Empresa", or only the role when the company is not known. */
export function jobTitle(job: Pick<Job, 'role' | 'company'>) {
  return job.company ? `${job.role} — ${job.company}` : job.role;
}

/** Column order of the CSV export, also accepted by the import. */
export const jobCsvColumns = [
  'company',
  'role',
  'recruiterName',
  'recruiterEmail',
  'recruiterPhone',
  'jobUrl',
  'source',
  'resumeId',
  'subject',
  'status',
  'notes',
  'appliedAt',
  'createdAt',
  'fitScore',
] as const;
