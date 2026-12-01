import { emptyJob, fitVerdict, type Job, jobFunnel, parseJob } from '@cv-studio/core/jobs';
import { describe, expect, it } from 'vitest';

const job = (id: number, status: Job['status'], fitScore: number | null, appliedAt: string | null = null): Job => ({
  ...emptyJob(),
  id,
  role: `Vaga ${id}`,
  status,
  fitScore,
  appliedAt,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('nota de fit', () => {
  it('aceita inteiro de 0 a 100 ou vazio', () => {
    expect(parseJob({ role: 'Dev', fitScore: 0 })).toMatchObject({ fitScore: 0 });
    expect(parseJob({ role: 'Dev', fitScore: '87' })).toMatchObject({ fitScore: 87 });
    expect(parseJob({ role: 'Dev', fitScore: ' 87 ' })).toMatchObject({ fitScore: 87 });
    expect(parseJob({ role: 'Dev', fitScore: '' })).toMatchObject({ fitScore: null });
    expect(parseJob({ role: 'Dev', fitScore: '  ' })).toMatchObject({ fitScore: null });
    expect(parseJob({ role: 'Dev' })).toMatchObject({ fitScore: null });
    // Number() would accept these as 1, 0, 16 and 10.
    for (const bad of [101, -1, 7.5, 'alto', true, false, [], '0x10', '1e1', Number.NaN])
      expect(parseJob({ role: 'Dev', fitScore: bad })).toMatch(/Nota de fit/);
  });

  it('usa as faixas da avaliação da skill', () => {
    expect([100, 75, 74, 60, 59, 45, 44, 30, 29, 0].map(fitVerdict)).toEqual([
      'Forte',
      'Forte',
      'Boa',
      'Boa',
      'Moderada',
      'Moderada',
      'Fraca',
      'Fraca',
      'Ruim',
      'Ruim',
    ]);
  });
});

describe('funil', () => {
  it('conta as etapas pelo status atual, com taxas e nota média', () => {
    const funnel = jobFunnel([
      job(1, 'rascunho', 50),
      job(2, 'enviado', 70, '2026-01-02'),
      job(3, 'entrevista', 80, '2026-01-02'),
      job(4, 'oferta', null, '2026-01-02'),
      job(5, 'recusado', 41, '2026-01-02'),
      job(6, 'rascunho', null, '2026-01-02'),
    ]);
    expect(funnel.stages.map((s) => [s.label, s.count, s.averageFit])).toEqual([
      ['Cadastradas', 6, 60],
      ['Candidaturas', 5, 64],
      ['Entrevistas', 2, 80],
      ['Ofertas', 1, null],
    ]);
    expect(funnel.rejected).toMatchObject({ count: 1, averageFit: 41 });
    expect(funnel.interviewRate).toBe(40);
    expect(funnel.offerRate).toBe(50);
  });

  it('não divide por zero sem candidaturas', () => {
    const funnel = jobFunnel([job(1, 'rascunho', null)]);
    expect(funnel.interviewRate).toBeNull();
    expect(funnel.offerRate).toBeNull();
  });
});
