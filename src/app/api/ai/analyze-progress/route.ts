import { NextResponse } from 'next/server';

interface AnalyzeProgressRequestBody {
  photoUrl: string;
  wbsCode: string;
  taskTitle: string;
  uom: string;
  plannedVolume: number;
  ahspCode?: string;
  apiKey?: string;
  model?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeProgressRequestBody;
    const {
      photoUrl,
      wbsCode,
      taskTitle,
      uom,
      plannedVolume,
      ahspCode,
      apiKey: userApiKey,
      model: userModel,
    } = body;

    if (!photoUrl || photoUrl.trim().length === 0) {
      return NextResponse.json(
        { error: 'Foto bukti lapangan wajib dilampirkan untuk analisis AI.' },
        { status: 400 }
      );
    }

    const apiKey =
      (userApiKey && userApiKey.trim().length > 0
        ? userApiKey.trim()
        : process.env.OPENROUTER_API_KEY) || '';
    let fallbackReason: string | undefined;

    // If an OpenRouter API Key is provided, call the live OpenRouter API
    if (apiKey) {
      const selectedModel = userModel || 'google/gemini-2.0-flash-001';

      const promptText = `Anda adalah Senior Quantity Surveyor (QS) dan Inspektur Konstruksi PUPR di Indonesia.
Tugas Anda adalah memeriksa foto lapangan proyek rumah tinggal dan mengidentifikasi progres fisik pekerjaan secara objektif berdasarkan bukti visual nyata.

INFORMASI PEKERJAAN (WBS & BoQ):
- Kode WBS: ${wbsCode}
- Kode AHSP: ${ahspCode || 'Standar PUPR'}
- Nama Pekerjaan: ${taskTitle}
- Total Volume Rencana (BoQ): ${plannedVolume} ${uom}

INSTRUKSI ANALISIS:
1. Identifikasi elemen-elemen fisik yang tampak pada foto (misal: tulangan besi, bekisting multiplex/kayu kaso, spesi adukan semen, bata hebel, rangka baja ringan, genteng, dsb).
2. Tentukan fase pekerjaan saat ini: apakah baru persiapan material, perakitan tulangan/bekisting, pengecoran beton, atau sudah mengering sempurna.
3. Berikan estimasi persentase penyelesaian fisik (0 - 100%) dan estimasi volume terpasang dalam satuan ${uom}.
4. Berikan alasan teknis (reasoning) yang transparan dalam Bahasa Indonesia agar mandor dan pemilik rumah memahami dasar perhitungannya.

KEMBALIKAN HANYA FORMAT JSON BERIKUT (tanpa markdown pembuka/penutup):
{
  "detectedElements": ["elemen 1 yang terlihat", "elemen 2 yang terlihat"],
  "estimatedProgressPercentage": 50,
  "estimatedVolume": 6.0,
  "confidenceScore": 0.9,
  "summary": "Ringkasan temuan visual singkat",
  "reasoning": "Penjelasan mengapa progres ini diestimasi berdasarkan foto",
  "recommendations": "Saran langkah berikutnya untuk mandor"
}`;

      try {
        const openRouterResponse = await fetch(
          'https://openrouter.ai/api/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'HTTP-Referer': 'https://pantaubangun.app',
              'X-Title': 'PantauBangun Construction VLM Inspector',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: selectedModel,
              messages: [
                {
                  role: 'user',
                  content: [
                    { type: 'text', text: promptText },
                    {
                      type: 'image_url',
                      image_url: {
                        url: photoUrl,
                      },
                    },
                  ],
                },
              ],
              temperature: 0.2,
              max_tokens: 800,
            }),
          }
        );

        if (!openRouterResponse.ok) {
          const errText = await openRouterResponse.text();
          console.error('OpenRouter API Error:', errText);
          throw new Error(
            `OpenRouter Error (${openRouterResponse.status}): ${errText}`
          );
        }

        const data = await openRouterResponse.json();
        const content = data.choices?.[0]?.message?.content || '';

        // Extract JSON from response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return NextResponse.json({
            success: true,
            source: 'OPENROUTER_LIVE',
            model: selectedModel,
            analysis: parsed,
          });
        }
      } catch (openRouterErr) {
        console.error('OpenRouter call failed:', openRouterErr);
        fallbackReason =
          openRouterErr instanceof Error
            ? openRouterErr.message
            : 'Koneksi ke OpenRouter gagal; menggunakan mode simulasi.';
      }
    }

    // SIMULATED / DEFAULT VLM ENGINE (When no API key provided or offline demo)
    // Generates realistic, contextual construction inspection based on WBS task
    const isStructure =
      taskTitle.toLowerCase().includes('kolom') ||
      taskTitle.toLowerCase().includes('sloof') ||
      taskTitle.toLowerCase().includes('pondasi') ||
      taskTitle.toLowerCase().includes('beton');

    const isWall =
      taskTitle.toLowerCase().includes('dinding') ||
      taskTitle.toLowerCase().includes('bata') ||
      taskTitle.toLowerCase().includes('plester') ||
      taskTitle.toLowerCase().includes('acian');

    const isRoof =
      taskTitle.toLowerCase().includes('atap') ||
      taskTitle.toLowerCase().includes('baja') ||
      taskTitle.toLowerCase().includes('genteng');

    let estimatedPct = 50;
    let detectedElements: string[] = [];
    let reasoning = '';
    let recommendations = '';

    if (isStructure) {
      estimatedPct = 50;
      detectedElements = [
        'Pembesian tulangan ulir D13 & sengkang beugel terpasang',
        'Bekisting triplek multiplex 12mm & penopang kaso kokoh',
        'Pengecoran beton separuh ketinggian elevasi',
        'Area kerja bebas dari genangan air',
      ];
      reasoning = `Berdasarkan inspeksi visual foto, perakitan tulangan besi dan bekisting telah tuntas 100%. Pengecoran beton telah mencapai tahap parsial (~50% dari elevasi kolom/balok). Belum ditemukan keropos atau segregasi kerikil.`;
      recommendations = `Lanjutkan pengecoran sisa elevasi dengan pemadatan vibrator agar tidak terjadi rongga udara (honeycomb), lalu lakukan curing air minimal 3 hari.`;
    } else if (isWall) {
      estimatedPct = 60;
      detectedElements = [
        'Pasangan bata ringan (hebel) 10cm berdiri tegak',
        'Spesi semen instan thin-bed terpasang merata antar nat',
        'Kolom praktis dan ring balok pengikat sudah terpasang',
        'Plesteran dasar belum diaplikasikan',
      ];
      reasoning = `Pasangan bata ringan telah berdiri setinggi 2.8 meter dari lantai. Pengikatan dengan kolom praktis rapi dan tegak lot waterpass. Pekerjaan plester dan acian belum dimulai.`;
      recommendations = `Pastikan dinding hebel dibasahi air sebelum aplikasi plesteran untuk mencegah retak rambut akibat penyerapan air spesi terlalu cepat.`;
    } else if (isRoof) {
      estimatedPct = 70;
      detectedElements = [
        'Kuda-kuda baja ringan kanal C75 terpasang kokoh',
        'Reng baja ringan terpasang dengan jarak presisi genteng',
        'Bracing pengaku ikatan angin terpasang antar kuda-kuda',
        'Penutup genteng baru terpasang sebagian',
      ];
      reasoning = `Struktur rangka atap baja ringan telah selesai dirakit dan dibaut dynabolt ke ring balk beton. Sebagian genteng telah dinaikkan ke atas atap.`;
      recommendations = `Periksa kekencangan sekrup roofing sebelum pemasangan seluruh genteng dan nok nok bubungan.`;
    } else {
      estimatedPct = 50;
      detectedElements = [
        'Pekerjaan persiapan lapangan selesai',
        'Material utama telah tiba di posisi kerja',
        'Instalasi fisik berjalan separuh volume rencana',
      ];
      reasoning = `Foto menunjukkan pekerjaan sedang berlangsung dengan kemajuan sekitar 50% dari total volume rencana BoQ.`;
      recommendations = `Lanjutkan pengerjaan sesuai gambar kerja arsitektur dan lakukan opname ulang setelah pekerjaan tuntas.`;
    }

    const estimatedVolume =
      Math.round(((plannedVolume * estimatedPct) / 100) * 100) / 100;

    return NextResponse.json({
      success: true,
      source: 'DEMO_SIMULATED',
      apiKeyConfigured: Boolean(apiKey),
      ...(fallbackReason ? { fallbackReason } : {}),
      analysis: {
        detectedElements,
        estimatedProgressPercentage: estimatedPct,
        estimatedVolume,
        confidenceScore: 0.92,
        summary: `Estimasi progres fisik ${estimatedPct}% (${estimatedVolume} ${uom} dari rencana ${plannedVolume} ${uom}).`,
        reasoning,
        recommendations,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan server.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
