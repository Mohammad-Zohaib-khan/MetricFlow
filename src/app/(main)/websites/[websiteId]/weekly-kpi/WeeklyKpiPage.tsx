'use client';

import { Column, Grid, Heading, Row, Text, TextField } from '@umami/react-zen';
import { useState } from 'react';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Panel } from '@/components/common/Panel';
import { useWebsite } from '@/components/hooks';
import { fromZonedTime } from 'date-fns-tz';
import { DownloadButton } from '@/components/input/DownloadButton';
import { useApi } from '@/components/hooks/useApi';
import { useTimezone } from '@/components/hooks/useTimezone';
import styles from './WeeklyKpiPage.module.css';

type Kpi = {
  key: string;
  label: string;
  current: number;
  previous: number;
  absoluteChange: number;
  percentageChange: number | null;
  percentagePointChange: number | null;
  unit: 'count' | 'percent' | 'percentage-point' | 'seconds';
  direction: 'up' | 'down' | 'flat';
  alertStatus: 'none' | 'new' | 'unavailable';
  insight: string;
};

type KpiResponse = {
  period: {
    startAt: number;
    endAt: number;
    previousStartAt: number;
    previousEndAt: number;
    timezone: string;
  };
  kpis: Kpi[];
  alerts: { key: string; label: string; message: string }[];
  insights: string[];
};

function formatValue(kpi: Kpi) {
  if (kpi.unit === 'seconds') {
    const seconds = Math.round(kpi.current);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  }
  if (kpi.unit === 'percentage-point') {
    return `${kpi.current.toFixed(1)}%`;
  }
  return Math.round(kpi.current).toLocaleString();
}

function formatChange(kpi: Kpi) {
  if (kpi.percentagePointChange !== null) {
    const sign = kpi.percentagePointChange > 0 ? '+' : '';
    return `${sign}${kpi.percentagePointChange.toFixed(1)} pp`;
  }
  if (kpi.percentageChange === null) {
    return kpi.previous === 0 && kpi.current > 0 ? 'New activity' : 'N/A';
  }
  const sign = kpi.percentageChange > 0 ? '+' : '';
  return `${sign}${kpi.percentageChange.toFixed(1)}%`;
}

export function WeeklyKpiPage({ websiteId }: { websiteId: string }) {
  const { get, useQuery } = useApi();
  const { timezone } = useTimezone();
  const website = useWebsite();
  const [weekEnd, setWeekEnd] = useState('');
  const [visitorDeclineThreshold, setVisitorDeclineThreshold] = useState('20');
  const [eventDeclineThreshold, setEventDeclineThreshold] = useState('20');
  const [bounceIncreaseThreshold, setBounceIncreaseThreshold] = useState('5');

  const weekEndAt = weekEnd
    ? +fromZonedTime(`${weekEnd}T12:00:00`,timezone)
    : undefined;

  const query = useQuery<KpiResponse>({
    queryKey: [
      'weekly-kpi',
      { websiteId, timezone, weekEndAt, visitorDeclineThreshold, eventDeclineThreshold, bounceIncreaseThreshold },
    ],
    queryFn: () =>
      get(`/websites/${websiteId}/weekly-kpi`, {
        timezone,
        weekEndAt,
        visitorDeclineThreshold: Number(visitorDeclineThreshold),
        eventDeclineThreshold: Number(eventDeclineThreshold),
        bounceIncreaseThreshold: Number(bounceIncreaseThreshold),
      }),
  });

  const csvData =
    query.data?.kpis.map(kpi => ({
      metric: kpi.label,
      currentPeriod: kpi.current,
      previousPeriod: kpi.previous,
      absoluteChange: kpi.absoluteChange,
      change: kpi.percentagePointChange ?? kpi.percentageChange ?? '',
      changeType: kpi.percentagePointChange !== null ? 'percentage-point' : 'percentage',
      alertStatus: query.data.alerts.some(alert => alert.key === kpi.key) ? 'alert' : kpi.alertStatus,
    })) ?? [];

  return (
    <Column gap="6">
      {/demo|api test|synthetic/i.test(website?.name) && <Panel className={styles.filterPanel} style={{ borderColor: 'rgba(180, 135, 48, 0.28)' }}>
        <Row gap="2" alignItems="center" paddingX="4" paddingY="3">
          <Text weight="bold" >
            Synthetic demo dataset
          </Text>
          <Text size="sm" color="muted">
            Analytics shown here are generated local demonstration data, not live website traffic.
          </Text>
        </Row>
      </Panel>}
      <Row justifyContent="space-between" alignItems="center" gap="3" style={{ flexWrap: 'wrap' }} className={styles.toolbar}>
        <Heading size="lg">Weekly KPI Summary</Heading>
        <DownloadButton filename="weekly-kpi-summary" data={csvData} />
      </Row>

      <Panel className={styles.filterPanel}>
        <Column gap="3" padding="4">
          <Text weight="bold">Completed-period selection</Text>
          {query.data?.period && (
            <Text size="sm" color="muted">
              Current: {new Date(query.data.period.startAt).toLocaleDateString(undefined,{timeZone:timezone})} –
              {' '}
              {new Date(query.data.period.endAt).toLocaleDateString(undefined,{timeZone:timezone})} ·
              {' '}Timezone: {query.data.period.timezone}
            </Text>
          )}
          <Grid columns={{ base: '1fr', md: 'repeat(4, 1fr)' }} gap="3">
            <Column gap="1">
              <Text size="sm">Week ending</Text>
              <input
                type="date" aria-label="Week ending"
                value={weekEnd}
                onChange={event => setWeekEnd(event.target.value)}
                style={{ minHeight: 36, borderRadius: 6, padding: '6px 8px' }}
              />
            </Column>
            <TextField
              label="Visitor decline threshold (%)"
              value={visitorDeclineThreshold}
              onChange={setVisitorDeclineThreshold}
            />
            <TextField
              label="Event decline threshold (%)"
              value={eventDeclineThreshold}
              onChange={setEventDeclineThreshold}
            />
            <TextField
              label="Bounce increase threshold (pp)"
              value={bounceIncreaseThreshold}
              onChange={setBounceIncreaseThreshold}
            />
          </Grid>
        </Column>
      </Panel>

      <LoadingPanel
        data={query.data}
        isLoading={query.isLoading}
        isFetching={query.isFetching}
        error={query.error}
      >
        {query.data && (
          <Column gap="6">
            {query.data.alerts.length > 0 && (
              <Panel className={styles.alertPanel}>
                <Column gap="2" padding="4">
                  <Heading size="base">Threshold alerts</Heading>
                  {query.data.alerts.map(alert => (
                    <Text key={alert.key}>• {alert.message}</Text>
                  ))}
                </Column>
              </Panel>
            )}

            {query.data.insights.length > 0 && (
              <Panel className={styles.insightPanel}>
                <Column gap="2" padding="4">
                  <Heading size="base">Business insights</Heading>
                  {query.data.insights.map(insight => (
                    <Text key={insight}>{insight}</Text>
                  ))}
                </Column>
              </Panel>
            )}

            <div className={styles.kpiGrid}>
              {query.data.kpis.map(kpi => (
                <Panel key={kpi.key} className={styles.kpiCard}>
                  <Column gap="2" padding="4">
                    <Text weight="bold" className={styles.kpiLabel}>{kpi.label}</Text>
                    <Heading size="lg" className={styles.kpiValue}>{formatValue(kpi)}</Heading>
                    <Text size="sm" color="muted">
                      Previous: {kpi.unit === 'seconds'
                        ? `${Math.round(kpi.previous / 60)}m ${Math.round(kpi.previous % 60)}s`
                        : kpi.unit === 'percentage-point'
                          ? `${kpi.previous.toFixed(1)}%`
                          : kpi.previous.toLocaleString()}
                    </Text>
                    <Text weight="bold">
                      {formatChange(kpi)}
                    </Text>
                    <Text size="sm">{kpi.insight}</Text>
                  </Column>
                </Panel>
              ))}
            </div>
          </Column>
        )}
      </LoadingPanel>
    </Column>
  );
}
