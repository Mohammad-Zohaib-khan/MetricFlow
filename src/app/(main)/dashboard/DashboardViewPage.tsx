'use client';
import { Column } from '@umami/react-zen';
import { useEffect } from 'react';
import { BoardControls } from '@/app/(main)/boards/[boardId]/BoardControls';
import { BoardViewBody } from '@/app/(main)/boards/[boardId]/BoardViewBody';
import { PageBody } from '@/components/common/PageBody';
import { useBoard, useNavigation } from '@/components/hooks';
import { DashboardProvider } from './DashboardProvider';
import { DashboardViewHeader } from './DashboardViewHeader';
import { ReferenceDashboard } from './ReferenceDashboard';

function DashboardShell() {
  const { board } = useBoard();
  const rows = board?.parameters?.rows ?? [];
  const hasComponents = rows.some(row => row.columns?.some(column => !!column.component));

  if (!hasComponents) {
    return <ReferenceDashboard />;
  }

  return (
    <Column>
      <DashboardViewHeader />
      <BoardControls />
      <BoardViewBody />
    </Column>
  );
}

export function DashboardViewPage() {
  const { teamId, router } = useNavigation();

  useEffect(() => {
    if (teamId) {
      router.replace('/dashboard');
    }
  }, [teamId, router]);

  if (teamId) {
    return null;
  }

  return (
    <DashboardProvider>
      <PageBody>
        <DashboardShell />
      </PageBody>
    </DashboardProvider>
  );
}
