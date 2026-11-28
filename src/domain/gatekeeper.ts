import { FinancialTx, Project } from './types';
import { calculateProjectPhysicalProgress } from './progress-engine';

export function canClaimTermin(
  project: Project,
  terminId: string,
  now: Date = new Date()
): { allowed: boolean; reason?: string } {
  const termin = project.termins.find((t) => t.id === terminId);
  if (!termin) {
    return { allowed: false, reason: 'Data termin tidak ditemukan.' };
  }
  if (termin.status === 'PAID') {
    return { allowed: false, reason: 'Termin ini sudah dibayar lunas.' };
  }
  if (termin.status === 'PENDING_APPROVAL') {
    return {
      allowed: false,
      reason: 'Termin ini sudah diajukan dan sedang menunggu persetujuan pemilik rumah.',
    };
  }

  const physicalProgress = calculateProjectPhysicalProgress(project.stages);
  if (physicalProgress < termin.requiredPhysicalProgress) {
    return {
      allowed: false,
      reason: `Progres fisik saat ini (${physicalProgress}%) belum mencapai syarat minimal ${termin.requiredPhysicalProgress}%.`,
    };
  }

  if (termin.isRetention) {
    const openComplaints = project.punchList.filter(
      (item) => item.status !== 'VERIFIED_CLOSED'
    );
    if (openComplaints.length > 0) {
      return {
        allowed: false,
        reason: `Dana Retensi terkunci: Masih ada ${openComplaints.length} item komplain (Punch List) yang belum selesai diverifikasi.`,
      };
    }

    if (!project.bast1CompletedAt) {
      return {
        allowed: false,
        reason: 'Dana Retensi terkunci: BAST-1 (Serah Terima Sementara) belum ditandatangani.',
      };
    }

    const bastDate = new Date(project.bast1CompletedAt);
    const unlockDate = new Date(
      bastDate.getTime() + project.retentionPeriodDays * 24 * 60 * 60 * 1000
    );
    if (now < unlockDate) {
      return {
        allowed: false,
        reason: `Dana Retensi terkunci hingga masa pemeliharaan selesai pada ${unlockDate.toISOString().slice(0, 10)}.`,
      };
    }
  }

  return { allowed: true };
}

export function claimTermin(
  project: Project,
  terminId: string,
  now: Date = new Date()
): Project {
  const check = canClaimTermin(project, terminId, now);
  if (!check.allowed) {
    throw new Error(check.reason);
  }

  return {
    ...project,
    termins: project.termins.map((t) =>
      t.id === terminId ? { ...t, status: 'PENDING_APPROVAL' } : t
    ),
  };
}

export function approveTerminPayment(
  project: Project,
  terminId: string,
  now: Date = new Date()
): Project {
  const termin = project.termins.find((t) => t.id === terminId);
  if (!termin) {
    throw new Error('Data termin tidak ditemukan.');
  }
  if (termin.status !== 'PENDING_APPROVAL') {
    throw new Error('Hanya termin berstatus PENDING_APPROVAL yang dapat disetujui pembayarannya.');
  }

  const timestamp = now.toISOString();
  const terminTx: FinancialTx = {
    id: `tx-termin-${termin.id}-${now.getTime()}`,
    projectId: project.id,
    txType: 'TERMIN',
    description: `Pembayaran ${termin.name}`,
    amount: termin.amount,
    status: 'APPROVED',
    createdAt: timestamp,
    approvedAt: timestamp,
  };

  return {
    ...project,
    termins: project.termins.map((t) =>
      t.id === terminId ? { ...t, status: 'PAID' } : t
    ),
    transactions: [terminTx, ...project.transactions],
  };
}

export function rejectTerminClaim(project: Project, terminId: string): Project {
  const termin = project.termins.find((t) => t.id === terminId);
  if (!termin) {
    throw new Error('Data termin tidak ditemukan.');
  }
  if (termin.status !== 'PENDING_APPROVAL') {
    throw new Error('Hanya termin berstatus PENDING_APPROVAL yang dapat ditolak.');
  }

  return {
    ...project,
    termins: project.termins.map((t) =>
      t.id === terminId ? { ...t, status: 'CLAIMABLE' } : t
    ),
  };
}

export function syncTerminStatuses(
  project: Project,
  now: Date = new Date()
): Project {
  return {
    ...project,
    termins: project.termins.map((t) => {
      if (t.status !== 'LOCKED') return t;
      const check = canClaimTermin(project, t.id, now);
      return check.allowed ? { ...t, status: 'CLAIMABLE' } : t;
    }),
  };
}
