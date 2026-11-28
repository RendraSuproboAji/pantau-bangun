export type ContractType = 'TURNKEY' | 'COST_PLUS' | 'HYBRID';
export type UserRole = 'OWNER' | 'MANDOR' | 'INSPECTOR';

export interface StageTask {
  id: string;
  stageId: string;
  wbsCode: string; // e.g. '1.1.1'
  ahspCode: string; // e.g. 'AHSP A.2.2.1.4'
  title: string;
  uom: string; // e.g. 'm¹', 'm²', 'm³', 'titik'
  plannedVolume: number;
  actualVolume: number;
  taskWeightInStage: number; // 0..100 within stage
  progressPercentage: number; // 0..100 verified progress
  pendingMandorProgress?: number; // 0..100 claimed by mandor awaiting owner verification
  status: 'PENDING_REVIEW' | 'VERIFIED';
  latestPhotoUrl?: string;
  updatedAt?: string;
}

export interface ConstructionStage {
  id: string;
  projectId: string;
  wbsCode: string; // e.g. '1.1'
  sequenceOrder: number;
  name: string;
  weightPercentage: number; // 0..100 of total project
  allocatedBudget: number;
  tasks: StageTask[];
}

export type TxType = 'DP' | 'TERMIN' | 'MATERIAL' | 'LABOR' | 'CASH_ADVANCE';
export type TxStatus = 'PENDING' | 'APPROVED' | 'NEEDS_REVISION';

export interface FinancialTx {
  id: string;
  projectId: string;
  stageId?: string;
  txType: TxType;
  description: string;
  amount: number;
  receiptPhotoUrl?: string;
  deliveryPhotoUrl?: string;
  status: TxStatus;
  revisionNote?: string;
  createdAt: string;
  approvedAt?: string;
}

export interface PaymentTermin {
  id: string;
  projectId: string;
  name: string;
  requiredPhysicalProgress: number; // 0..100
  percentageOfContract: number;
  amount: number;
  isRetention: boolean;
  status: 'LOCKED' | 'CLAIMABLE' | 'PENDING_APPROVAL' | 'PAID';
}

export type PunchListStatus = 'OPEN' | 'FIXED_BY_CONTRACTOR' | 'VERIFIED_CLOSED';

export interface PunchListItem {
  id: string;
  projectId: string;
  stageId: string;
  title: string;
  areaLocation: string;
  defectPhotoUrl: string;
  fixedPhotoUrl?: string;
  status: PunchListStatus;
  createdAt: string;
}

export interface ChangeOrder {
  id: string;
  projectId: string;
  stageId: string;
  title: string;
  costDelta: number; // positive or negative Rp
  scheduleDaysDelta: number;
  status: 'PROPOSED' | 'APPROVED' | 'REJECTED';
}

export interface Project {
  id: string;
  name: string;
  contractType: ContractType;
  initialBudget: number;
  approvedAddendumAmount: number;
  dpPercentage: number;
  retentionPercentage: number;
  retentionPeriodDays: number;
  startDate: string;
  targetEndDate: string;
  bast1CompletedAt?: string;
  stages: ConstructionStage[];
  transactions: FinancialTx[];
  termins: PaymentTermin[];
  punchList: PunchListItem[];
  changeOrders: ChangeOrder[];
  // Fitur Khusus Mandor
  workers?: WorkerAttendance[];
  siteLogs?: DailySiteLog[];
  materialRequisitions?: MaterialRequisition[];
  // Fitur Khusus Pemilik
  materialSelections?: MaterialSelectionItem[];
  dailyStories?: DailyStory[];
}

// ==================== FITUR KHUSUS MANDOR LAPANGAN ====================
export type WorkerTrade = 'TUKANG_BATU' | 'TUKANG_BESI' | 'TUKANG_KAYU' | 'KENEK';

export interface WorkerAttendance {
  id: string;
  workerName: string;
  trade: WorkerTrade;
  dailyRate: number; // e.g. Rp 150.000 tukang, Rp 100.000 kenek
  daysWorked: number; // 0..7 hari kerja minggu ini
  kasbonAmount: number; // total kasbon minggu ini
}

export type WeatherType = 'CERAH' | 'MENDUNG' | 'HUJAN_RINGAN' | 'HUJAN_LEBAT';

export interface DailySiteLog {
  id: string;
  date: string;
  weather: WeatherType;
  weatherDelayHours: number;
  tukangBatuCount: number;
  tukangBesiCount: number;
  tukangKayuCount: number;
  kenekCount: number;
  quickNote: string;
}

export type MaterialUrgency = 'HARI_INI' | 'BESOK_PAGI' | 'LUSA';
export type RequisitionStatus = 'PENDING' | 'APPROVED' | 'DELIVERED';

export interface MaterialRequisition {
  id: string;
  materialName: string;
  quantity: number;
  uom: string;
  urgency: MaterialUrgency;
  status: RequisitionStatus;
  createdAt: string;
}

// ==================== FITUR KHUSUS PEMILIK RUMAH ====================
export interface MaterialSelectionItem {
  id: string;
  category: 'LANTAI' | 'CAT_DINDING' | 'SANITAIR';
  name: string;
  specCode: string;
  brand: string;
  baseAllowancePerUnit: number; // e.g. 180000 / m²
  selectedPricePerUnit: number; // e.g. 260000 / m²
  volume: number; // e.g. 120 m²
  photoUrl: string;
  status: 'PENDING' | 'APPROVED_BY_OWNER';
}

export interface DailyStory {
  id: string;
  date: string;
  title: string;
  narration: string;
  beforePhotoUrl?: string;
  afterPhotoUrl: string;
  progressHighlight: string;
}

export interface EwsResult {
  physicalProgress: number;
  effectiveSpendPercentage: number;
  effectiveSpendAmount: number;
  finalBudgetCeiling: number;
  gapPercentage: number;
  overBudgetStageNames: string[];
  status: 'GREEN' | 'YELLOW' | 'RED';
  message: string;
}
