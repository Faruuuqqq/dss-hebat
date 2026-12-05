'use client';
import type { ModuleId } from '@/lib/workspace-demo';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { MasterLocations } from '@/features/locations/MasterLocations';
import { MasterCriteria } from '@/features/criteria/MasterCriteria';
import { Configure } from '@/features/scenarios/Configure';
import { AhpPage } from '@/features/ahp/AhpPage';
import { MatrixPage } from '@/features/matrix/MatrixPage';
import { TopsisPage } from '@/features/topsis/TopsisPage';
import { Budget } from '@/features/budget/Budget';
import { SensitivityPage } from '@/features/sensitivity/SensitivityPage';
import { GIS } from '@/features/gis/GIS';
import { Report } from '@/features/reports/Report';
export function WorkspacePage({ module }: {
  module: ModuleId;
}) {
  switch (module) {
    case '/dashboard': return <Dashboard />;
    case '/lokasi': return <MasterLocations />;
    case '/kriteria': return <MasterCriteria />;
    case '/skenario': return <Configure />;
    case '/ahp': return <AhpPage />;
    case '/matriks': return <MatrixPage />;
    case '/topsis': return <TopsisPage />;
    case '/sensitivitas': return <SensitivityPage />;
    case '/peta': return <GIS />;
    case '/anggaran': return <Budget />;
    case '/laporan': return <Report />;
  }
}
