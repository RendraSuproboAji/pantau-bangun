import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/ai/analyze-progress/route';

describe('AI VLM Analyze Progress API Route (/api/ai/analyze-progress)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 error when photoUrl is missing or empty', async () => {
    const req = new Request('http://localhost/api/ai/analyze-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        photoUrl: '',
        wbsCode: '1.3.1',
        taskTitle: 'Pekerjaan Kolom',
        uom: 'm3',
        plannedVolume: 12,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/Foto bukti lapangan wajib dilampirkan/i);
  });

  it('returns contextual simulation when no OpenRouter API key is configured', async () => {
    const req = new Request('http://localhost/api/ai/analyze-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6',
        wbsCode: '1.3.1',
        taskTitle: 'Pengecoran Kolom Praktis & Utama',
        uom: 'm3',
        plannedVolume: 12,
        ahspCode: 'A.4.1.1.17',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.source).toBe('DEMO_SIMULATED');
    expect(data.analysis).toBeDefined();
    expect(data.analysis.detectedElements).toBeInstanceOf(Array);
    expect(data.analysis.detectedElements.length).toBeGreaterThan(0);
    expect(typeof data.analysis.estimatedProgressPercentage).toBe('number');
    expect(data.analysis.estimatedProgressPercentage).toBeGreaterThanOrEqual(0);
    expect(data.analysis.estimatedProgressPercentage).toBeLessThanOrEqual(100);
    expect(typeof data.analysis.estimatedVolume).toBe('number');
    expect(typeof data.analysis.confidenceScore).toBe('number');
    expect(data.analysis.summary).toBeTruthy();
    expect(data.analysis.reasoning).toBeTruthy();
    expect(data.analysis.recommendations).toBeTruthy();
  });

  it('calls OpenRouter chat completions endpoint when apiKey is provided', async () => {
    const mockOpenRouterResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              detectedElements: ['Bekisting multiplex terpasang', 'Pembesian kolom D13'],
              estimatedProgressPercentage: 65,
              estimatedVolume: 7.8,
              confidenceScore: 0.94,
              summary: 'Bekisting dan pembesian selesai, siap pengecoran',
              reasoning: 'Visual menunjukkan besi ulir telah diikat kawat bendrat rapi dan bekisting 3 sisi siap',
              recommendations: 'Lakukan pembersihan dasar kolom sebelum menuang adukan cor',
            }),
          },
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockOpenRouterResponse,
    } as Response);

    const req = new Request('http://localhost/api/ai/analyze-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6',
        wbsCode: '1.3.1',
        taskTitle: 'Kolom struktur utama',
        uom: 'm3',
        plannedVolume: 12,
        apiKey: 'sk-or-v1-mockkey123456789',
        model: 'google/gemini-2.0-flash-001',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(fetch).toHaveBeenCalledWith(
      'https://openrouter.ai/api/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer sk-or-v1-mockkey123456789',
        }),
      })
    );
    expect(data.success).toBe(true);
    expect(data.source).toBe('OPENROUTER_LIVE');
    expect(data.analysis.estimatedProgressPercentage).toBe(65);
    expect(data.analysis.estimatedVolume).toBe(7.8);
    expect(data.analysis.detectedElements).toContain('Bekisting multiplex terpasang');
  });
});
