import type { Metadata } from 'next';
import { WeeklyKpiPage } from './WeeklyKpiPage';

export default async function ({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = await params;
  return <WeeklyKpiPage websiteId={websiteId} />;
}

export const metadata: Metadata = {
  title: 'Weekly KPI',
};
