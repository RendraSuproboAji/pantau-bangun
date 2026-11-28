import { ConstructionStage } from './types';

interface StageTemplateSpec {
  wbsCode: string;
  name: string;
  weightPercentage: number;
  tasks: {
    wbsCode: string;
    ahspCode: string;
    title: string;
    uom: string;
    plannedVolume: number;
    weight: number;
  }[];
}

const DEFAULT_RESIDENTIAL_TEMPLATE: StageTemplateSpec[] = [
  {
    wbsCode: '1.1',
    name: 'Pekerjaan Persiapan & Galian',
    weightPercentage: 5,
    tasks: [
      {
        wbsCode: '1.1.1',
        ahspCode: 'AHSP A.2.2.1.4',
        title: 'Pembersihan lahan & Bouwplank',
        uom: 'm¹',
        plannedVolume: 64,
        weight: 40,
      },
      {
        wbsCode: '1.1.2',
        ahspCode: 'AHSP A.2.3.1.1',
        title: 'Galian tanah pondasi',
        uom: 'm³',
        plannedVolume: 120,
        weight: 60,
      },
    ],
  },
  {
    wbsCode: '1.2',
    name: 'Pondasi & Struktur Bawah (Sloof)',
    weightPercentage: 15,
    tasks: [
      {
        wbsCode: '1.2.1',
        ahspCode: 'AHSP A.3.2.1.2',
        title: 'Pasangan batu kali / Footplat',
        uom: 'm³',
        plannedVolume: 45,
        weight: 50,
      },
      {
        wbsCode: '1.2.2',
        ahspCode: 'AHSP A.4.1.1.7',
        title: 'Pembesian & pengecoran beton Sloof',
        uom: 'm³',
        plannedVolume: 8,
        weight: 50,
      },
    ],
  },
  {
    wbsCode: '1.3',
    name: 'Struktur Kolom, Balok & Plat Lantai',
    weightPercentage: 25,
    tasks: [
      {
        wbsCode: '1.3.1',
        ahspCode: 'AHSP A.4.1.1.17',
        title: 'Kolom struktur utama',
        uom: 'm³',
        plannedVolume: 12,
        weight: 40,
      },
      {
        wbsCode: '1.3.2',
        ahspCode: 'AHSP A.4.1.1.20',
        title: 'Balok & Ring Balk',
        uom: 'm³',
        plannedVolume: 10,
        weight: 30,
      },
      {
        wbsCode: '1.3.3',
        ahspCode: 'AHSP A.4.1.1.22',
        title: 'Dak / Plat lantai beton',
        uom: 'm³',
        plannedVolume: 18,
        weight: 30,
      },
    ],
  },
  {
    wbsCode: '1.4',
    name: 'Pasangan Dinding, Plester & Acian',
    weightPercentage: 15,
    tasks: [
      {
        wbsCode: '1.4.1',
        ahspCode: 'AHSP A.4.4.1.9',
        title: 'Pasangan bata merah / hebel',
        uom: 'm²',
        plannedVolume: 320,
        weight: 50,
      },
      {
        wbsCode: '1.4.2',
        ahspCode: 'AHSP A.4.4.2.4',
        title: 'Plesteran & acian dinding',
        uom: 'm²',
        plannedVolume: 640,
        weight: 50,
      },
    ],
  },
  {
    wbsCode: '1.5',
    name: 'Rangka Atap & Penutup Atap',
    weightPercentage: 10,
    tasks: [
      {
        wbsCode: '1.5.1',
        ahspCode: 'AHSP A.4.5.2.1',
        title: 'Pemasangan rangka baja ringan',
        uom: 'm²',
        plannedVolume: 140,
        weight: 50,
      },
      {
        wbsCode: '1.5.2',
        ahspCode: 'AHSP A.4.5.2.3',
        title: 'Pemasangan genteng & nok',
        uom: 'm²',
        plannedVolume: 140,
        weight: 50,
      },
    ],
  },
  {
    wbsCode: '1.6',
    name: 'Mekanikal, Elektrikal & Plumbing (MEP)',
    weightPercentage: 10,
    tasks: [
      {
        wbsCode: '1.6.1',
        ahspCode: 'AHSP A.5.1.1.1',
        title: 'Instalasi pipa air bersih, kotor & septic tank',
        uom: 'm¹',
        plannedVolume: 95,
        weight: 50,
      },
      {
        wbsCode: '1.6.2',
        ahspCode: 'AHSP A.8.4.6.1',
        title: 'Instalasi kabel listrik, lampu & stopkontak',
        uom: 'titik',
        plannedVolume: 48,
        weight: 50,
      },
    ],
  },
  {
    wbsCode: '1.7',
    name: 'Finishing Lantai, Kusen, Plafon & Cat',
    weightPercentage: 20,
    tasks: [
      {
        wbsCode: '1.7.1',
        ahspCode: 'AHSP A.4.4.3.35',
        title: 'Pasang keramik lantai & dinding kamar mandi',
        uom: 'm²',
        plannedVolume: 180,
        weight: 35,
      },
      {
        wbsCode: '1.7.2',
        ahspCode: 'AHSP A.4.6.1.1',
        title: 'Pasang kusen, pintu, jendela & plafon gypsum',
        uom: 'm²',
        plannedVolume: 160,
        weight: 35,
      },
      {
        wbsCode: '1.7.3',
        ahspCode: 'AHSP A.4.7.1.10',
        title: 'Pengecatan interior, eksterior & sanitair',
        uom: 'm²',
        plannedVolume: 720,
        weight: 30,
      },
    ],
  },
];

export function createDefaultStages(
  projectId: string,
  totalBudget: number
): ConstructionStage[] {
  return DEFAULT_RESIDENTIAL_TEMPLATE.map((spec, index) => {
    const stageId = `${projectId}-stage-${index + 1}`;
    return {
      id: stageId,
      projectId,
      wbsCode: spec.wbsCode,
      sequenceOrder: index + 1,
      name: spec.name,
      weightPercentage: spec.weightPercentage,
      allocatedBudget: Math.round((totalBudget * spec.weightPercentage) / 100),
      tasks: spec.tasks.map((t, tIdx) => ({
        id: `${stageId}-task-${tIdx + 1}`,
        stageId,
        wbsCode: t.wbsCode,
        ahspCode: t.ahspCode,
        title: t.title,
        uom: t.uom,
        plannedVolume: t.plannedVolume,
        actualVolume: 0,
        taskWeightInStage: t.weight,
        progressPercentage: 0,
        status: 'VERIFIED',
      })),
    };
  });
}
