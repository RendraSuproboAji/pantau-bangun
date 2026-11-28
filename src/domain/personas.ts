import { ScenarioId } from './scenario-presets';

export interface OwnerPersona {
  id: string;
  name: string;
  age: number;
  profession: string;
  avatarUrl: string;
  houseTitle: string;
  location: string;
  specs: string; // e.g. 'Tipe 120 m² (2 Lantai)'
  contractBudget: number;
  scenarioId: ScenarioId;
  badge: string;
  badgeType: 'GREEN' | 'YELLOW' | 'RED';
  headline: string;
  description: string;
  assignedMandor: string;
}

export interface MandorPersona {
  id: string;
  name: string;
  yearsExperience: number;
  specialty: string;
  avatarUrl: string;
  assignedProjectName: string;
  assignedOwnerName: string;
  location: string;
  scenarioId: ScenarioId;
  activeTukangCount: number;
  siteConditionBadge: string;
  conditionType: 'GREEN' | 'YELLOW' | 'RED';
  currentFocus: string;
  dailyRate: number;
}

export const OWNER_PERSONAS: OwnerPersona[] = [
  {
    id: 'owner-dedy',
    name: 'Pak Dedy Prasetyo',
    age: 38,
    profession: 'Karyawan Swasta (BUMN)',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    houseTitle: 'Pembangunan Rumah Pertama Grand Galaxy',
    location: 'Bekasi Selatan',
    specs: 'Tipe 120 m² • 2 Lantai',
    contractBudget: 720_000_000,
    scenarioId: 'ON_TRACK',
    badge: '🟢 EWS Hijau (On-Track)',
    badgeType: 'GREEN',
    headline: 'Pondasi tuntas tepat waktu, siap cairkan Termin 1',
    description:
      'Membangun rumah pertama untuk keluarga. Sangat tertib mengecek kesesuaian mutu beton K-250 dan ingin memastikan pencairan termin sesuai bukti opname fisik.',
    assignedMandor: 'Pak Wardi (Mandor Struktur & Sipil)',
  },
  {
    id: 'owner-susi',
    name: 'Ibu Susi Rahmawati',
    age: 42,
    profession: 'Pengusaha Butik & Desain',
    avatarUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    houseTitle: 'Renovasi Mewah Modern Minimalis BSD',
    location: 'BSD City, Tangerang',
    specs: 'Tipe 135 m² • 2 Lantai',
    contractBudget: 840_000_000,
    scenarioId: 'COST_OVERRUN',
    badge: '🔴 EWS Merah Biaya (Overrun)',
    badgeType: 'RED',
    headline: 'Sering upgrade finishing: Granit 80x80 & kanopi baja',
    description:
      'Sangat menyukai desain estetika mewah. Meminta penggantian granit impor dan penambahan kanopi yang memicu pembengkakan anggaran (+Rp 109 Jt) dan draf Addendum RAB.',
    assignedMandor: 'Pak Syukur (Mandor Arsitektur & Finishing)',
  },
  {
    id: 'owner-hendra',
    name: 'Pak Hendra & Bu Maya',
    age: 33,
    profession: 'Pasangan Muda (Tech Professional)',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    houseTitle: 'Pembangunan Villa Griya Serpong',
    location: 'Serpong, Tangerang Selatan',
    specs: 'Tipe 150 m² • 2 Lantai',
    contractBudget: 950_000_000,
    scenarioId: 'WEATHER_DELAY',
    badge: '🟡 EWS Kuning/Merah (Jadwal Terlambat)',
    badgeType: 'YELLOW',
    headline: 'Cemas musim hujan lebat 12 hari menunda pengecoran',
    description:
      'Memantau perkembangan harian via smartphone. Mengikuti catatan cuaca mandor yang tertunda 24 jam dan mengawasi permintaan semen darurat (SOS) agar mutu tetap terjaga.',
    assignedMandor: 'Pak Daryono (Mandor Bangunan Bertingkat)',
  },
  {
    id: 'owner-adrian',
    name: 'Pak Adrian Soebroto',
    age: 56,
    profession: 'Pensiunan Senior Eksekutif',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    houseTitle: 'Rumah Tinggal Tropis Cibubur (Fase Serah Terima)',
    location: 'Cibubur, Jakarta Timur',
    specs: 'Tipe 140 m² • 2 Lantai',
    contractBudget: 880_000_000,
    scenarioId: 'RETENTION_LOCKED',
    badge: '🔒 Retensi 5% Terkunci (Punch List)',
    badgeType: 'YELLOW',
    headline: 'Memeriksa detail komplain sebelum melepas retensi Rp 44 Jt',
    description:
      'Teliti dan berpengalaman. Bangunan sudah 100% tuntas, namun ia menemukan 5 cacat mutu (keramik kopong, pintu seret) dan menahan dana retensi 5% hingga tuntas.',
    assignedMandor: 'Pak Maryadi (Mandor Servis & Pemeliharaan)',
  },
];

export const MANDOR_PERSONAS: MandorPersona[] = [
  {
    id: 'mandor-wardi',
    name: 'Pak Wardi',
    yearsExperience: 18,
    specialty: 'Spesialis Struktur Bawah & Pembesian Sloof',
    avatarUrl:
      'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=200&q=80',
    assignedProjectName: 'Rumah Pak Dedy - Grand Galaxy Bekasi',
    assignedOwnerName: 'Pak Dedy Prasetyo',
    location: 'Bekasi Selatan',
    scenarioId: 'ON_TRACK',
    activeTukangCount: 10,
    siteConditionBadge: '🟢 Cuaca Cerah • On-Schedule',
    conditionType: 'GREEN',
    currentFocus:
      'Pengecoran sloof pondasi beton K-250 kering sempurna. Sedang merakit tulangan kolom lt 1.',
    dailyRate: 180_000,
  },
  {
    id: 'mandor-daryono',
    name: 'Pak Daryono',
    yearsExperience: 22,
    specialty: 'Spesialis Konstruksi Bertingkat & Bondek Cor',
    avatarUrl:
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=200&q=80',
    assignedProjectName: 'Villa Griya Serpong (Pak Hendra & Bu Maya)',
    assignedOwnerName: 'Pak Hendra & Bu Maya',
    location: 'Serpong, Tangsel',
    scenarioId: 'WEATHER_DELAY',
    activeTukangCount: 7,
    siteConditionBadge: '🌧️ Hujan Deras • Pengecoran Ditunda',
    conditionType: 'RED',
    currentFocus:
      'Menunda cor dak lt 2 demi mutu slump beton. Mengajukan tiket darurat Semen SOS 50 sak & terpal.',
    dailyRate: 185_000,
  },
  {
    id: 'mandor-syukur',
    name: 'Pak Syukur',
    yearsExperience: 15,
    specialty: 'Spesialis Finishing Granit Tile & Fasad Baja WF',
    avatarUrl:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    assignedProjectName: 'Modern Minimalis BSD (Ibu Susi)',
    assignedOwnerName: 'Ibu Susi Rahmawati',
    location: 'BSD City',
    scenarioId: 'COST_OVERRUN',
    activeTukangCount: 12,
    siteConditionBadge: '🎨 Finishing Aktif • Rekap Addendum',
    conditionType: 'YELLOW',
    currentFocus:
      'Pemasangan Granit Tile 80x80 polished leveling spacer & rangka kanopi carport pesanan khusus Ibu Susi.',
    dailyRate: 195_000,
  },
  {
    id: 'mandor-maryadi',
    name: 'Pak Maryadi',
    yearsExperience: 20,
    specialty: 'Spesialis Servis Mutu, Injeksi Nat & Pintu Kusen',
    avatarUrl:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    assignedProjectName: 'Rumah Tropis Cibubur (Pak Adrian)',
    assignedOwnerName: 'Pak Adrian Soebroto',
    location: 'Cibubur, Jaktim',
    scenarioId: 'RETENTION_LOCKED',
    activeTukangCount: 5,
    siteConditionBadge: '🛠️ Perbaikan 5 Tiket Komplain Cacat',
    conditionType: 'YELLOW',
    currentFocus:
      'Merapikan 11 keping granit kopong & mengetam daun pintu seret agar BAST-2 ditandatangani dan retensi cair.',
    dailyRate: 180_000,
  },
];
