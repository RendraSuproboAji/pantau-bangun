import { NextResponse } from 'next/server';
import {
  dispatchProjectAction,
  getCurrentScenarioId,
  getProject,
  ProjectAction,
} from '@/lib/store';
import { evaluateProjectEws } from '@/domain/finance-engine';
import { calculateProjectPhysicalProgress } from '@/domain/progress-engine';
import { SCENARIO_METAS } from '@/domain/scenario-presets';

export async function GET() {
  const project = getProject();
  return NextResponse.json({
    project,
    ews: evaluateProjectEws(project),
    physicalProgress: calculateProjectPhysicalProgress(project.stages),
    currentScenarioId: getCurrentScenarioId(),
    scenarios: SCENARIO_METAS,
  });
}

export async function POST(request: Request) {
  try {
    const action = (await request.json()) as ProjectAction;
    const result = dispatchProjectAction(action);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan.';
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
