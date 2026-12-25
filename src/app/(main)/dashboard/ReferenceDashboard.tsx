'use client';

import { Button, Column, Grid, Heading, Row, Text } from '@umami/react-zen';
import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Globe2, Monitor, Smartphone, Tablet, Users } from 'lucide-react';
import {
  useLoginQuery,
  useRealtimeQuery,
  useUserWebsitesQuery,
  useApi,
} from '@/components/hooks';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Panel } from '@/components/common/Panel';
import styles from './ReferenceDashboard.module.css';

type Website = { id: string; name: string; domain?: string };

function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

function formatChange(value: number | null) {
  if (value === null) return 'New';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

function Sparkline({ values, positive = true }: { values: number[]; positive?: boolean }) {
  const width = 120;
  const height = 36;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * width;
      const y = height - ((value - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className={styles.sparkline} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={positive ? '#6f8f72' : '#b36d68'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ReferenceDashboard() {
  const { user } = useLoginQuery();
  const websitesQuery = useUserWebsitesQuery({});
  const websites = (websitesQuery.data?.data || []) as Website[];
  const [websiteId, setWebsiteId] = useState('');
  const { get, useQuery } = useApi();

  useEffect(() => {
    if (!websiteId && websites.length > 0) {
      setWebsiteId(websites[0].id);
    }
  }, [websiteId, websites]);

  const realtime = useRealtimeQuery(websiteId);

  const [now] = useState(Date.now);
  const thirtyDayStart = now - 30 * 24 * 60 * 60 * 1000;
  const stats = useQuery({
    queryKey: ['reference-dashboard-stats', websiteId, thirtyDayStart, now],
    queryFn: () =>
      get(`/websites/${websiteId}/stats`, {
        startAt: thirtyDayStart,
        endAt: now,
        timezone: 'Asia/Kolkata',
        compare: 'prev',
      }),
    enabled: !!websiteId,
  });
  const pageviews = useQuery({
    queryKey: ['reference-dashboard-pageviews', websiteId, thirtyDayStart, now],
    queryFn: () =>
      get(`/websites/${websiteId}/pageviews`, {
        startAt: thirtyDayStart,
        endAt: now,
        timezone: 'Asia/Kolkata',
        unit: 'day',
        compare: 'prev',
      }),
    enabled: !!websiteId,
  });
  const topPages = useQuery({
    queryKey: ['reference-dashboard-pages', websiteId, thirtyDayStart, now],
    queryFn: () =>
      get(`/websites/${websiteId}/metrics`, {
        startAt: thirtyDayStart,
        endAt: now,
        timezone: 'Asia/Kolkata',
        type: 'path',
        limit: 5,
      }),
    enabled: !!websiteId,
  });
  const referrers = useQuery({
    queryKey: ['reference-dashboard-referrers', websiteId, thirtyDayStart, now],
    queryFn: () =>
      get(`/websites/${websiteId}/metrics`, {
        startAt: thirtyDayStart,
        endAt: now,
        timezone: 'Asia/Kolkata',
        type: 'referrer',
        limit: 5,
      }),
    enabled: !!websiteId,
  });
  const devices = useQuery({
    queryKey: ['reference-dashboard-devices', websiteId, thirtyDayStart, now],
    queryFn: () =>
      get(`/websites/${websiteId}/metrics`, {
        startAt: thirtyDayStart,
        endAt: now,
        timezone: 'Asia/Kolkata',
        type: 'device',
        limit: 5,
      }),
    enabled: !!websiteId,
  });

  const website = websites.find(item => item.id === websiteId);
  const data = stats.data;
  const isSynthetic =
    website?.name?.toLowerCase?.().includes('api test') ||
    website?.name?.toLowerCase?.().includes('demo') ||
    website?.domain?.includes('example.test');

  const bounce = data && data.visits ? (Math.min(data.bounces, data.visits) / data.visits) * 100 : 0;
  const previousBounce =
    data?.comparison?.visits
      ? (Math.min(data.comparison.bounces, data.comparison.visits) / data.comparison.visits) * 100
      : 0;
  const pageviewValues = useMemo(
    () => (pageviews.data?.pageviews || []).map(point => Number(point.y)),
    [pageviews.data],
  );

  const kpis = [
    {
      label: 'Visitors',
      value: data?.visitors || 0,
      previous: data?.comparison?.visitors || 0,
      icon: Users,
    },
    {
      label: 'Page views',
      value: data?.pageviews || 0,
      previous: data?.comparison?.pageviews || 0,
      icon: 'layers',
    },
    {
      label: 'Sessions',
      value: data?.visits || 0,
      previous: data?.comparison?.visits || 0,
      icon: 'clock',
    },
    {
      label: 'Bounce rate',
      value: bounce,
      previous: previousBounce,
      icon: 'trend',
      suffix: '%',
      reverse: true,
    },
  ];

  const firstName = user?.displayName || user?.username?.split('@')[0] || 'there';

  return (
    <Column gap="4" paddingX={{ base: '3', md: '6' }} paddingY="5" width="100%">
      <Row justifyContent="space-between" alignItems="center" gap="3" wrap="wrap">
        <Column gap="1">
          <Text size="sm" color="muted">MetricFlow workspace</Text>
          <Heading size={{ base: 'lg', md: '2xl' }}>Good evening, {firstName}</Heading>
        </Column>

      </Row>

      {isSynthetic && (
        <div className={styles.demoBanner}>
          <span>Synthetic demo dataset</span>
          <Text size="sm" color="muted">Values are generated for demonstration and are not live traffic.</Text>
        </div>
      )}

      <Row justifyContent="space-between" alignItems="center" wrap="wrap" gap="3">
        <Row gap="2" alignItems="center" wrap="wrap">
          {websites.map(item => (
            <Button
              key={item.id}
              size="sm"
              variant={item.id === websiteId ? 'primary' : 'quiet'}
              onPress={() => setWebsiteId(item.id)}
            >
              {item.name}
            </Button>
          ))}
        </Row>
        <Row gap="2" alignItems="center">
          <CalendarDays size={16} />
          30-day comparison
        </Row>
      </Row>

      <LoadingPanel data={data} isLoading={stats.isLoading} error={stats.error}>
        <Grid columns={{ base: '1fr', sm: '1fr 1fr', xl: 'repeat(4, 1fr)' }} gap="3">
          {kpis.map((item) => {
            const change = percentChange(item.value, item.previous);
            const positive = item.reverse ? change !== null && change < 0 : change !== null && change >= 0;
            return (
              <Panel key={item.label} className={styles.kpiCard}>
                <Row justifyContent="space-between" alignItems="flex-start">
                  <Column gap="1">
                    <Text size="sm" color="muted">{item.label}</Text>
                    <Heading size="lg">
                      {item.label === 'Bounce rate'
                        ? `${item.value.toFixed(1)}${item.suffix}`
                        : item.value.toLocaleString()}
                    </Heading>
                  </Column>
                  <div className={styles.kpiIcon}>
                    {typeof item.icon === 'string' ? <Globe2 size={18} /> : <item.icon size={18} />}
                  </div>
                </Row>
                <Row justifyContent="space-between" alignItems="flex-end" marginTop="3">
                  <Text size="sm" style={{ color: positive ? 'var(--mf-positive)' : 'var(--mf-negative)' }}>
                    {formatChange(change)}
                  </Text>
                  {item.label==='Page views' && pageviewValues.length>1 && <Sparkline values={pageviewValues} positive={positive} />}
                </Row>
              </Panel>
            );
          })}
        </Grid>
      </LoadingPanel>

      <Grid columns={{ base: '1fr', lg: '2fr 1fr' }} gap="3">
        <Panel className={styles.chartCard}>
          <Row justifyContent="space-between" alignItems="center">
            <Heading size="base">Page views over time</Heading>
            <Text size="sm" color="muted">Last 30 days</Text>
          </Row>
          <div className={styles.lineChart}>
            <svg viewBox="0 0 700 220" role="img" aria-label="Page views over time">
              {[0, 1, 2, 3, 4].map(line => (
                <line
                  key={line}
                  x1="0"
                  x2="700"
                  y1={20 + line * 45}
                  y2={20 + line * 45}
                  className={styles.gridLine}
                />
              ))}
              {pageviewValues.length > 1 && (
                <polyline
                  points={pageviewValues
                    .map((value, index) => {
                      const max = Math.max(...pageviewValues, 1);
                      const x = (index / (pageviewValues.length - 1)) * 700;
                      const y = 200 - (value / max) * 170;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                  fill="none"
                  className={styles.primaryLine}
                />
              )}
            </svg>
          </div>
        </Panel>

        <Panel className={styles.chartCard}>
          <Heading size="base">Traffic sources</Heading>
          <div className={styles.sourceRows}>
            {(referrers.data || []).slice(0, 5).map((item, index) => (
              <Row key={item.x} justifyContent="space-between" alignItems="center">
                <Row gap="2" alignItems="center">
                  <span className={styles.sourceDot} data-index={index} />
                  <Text size="sm">{item.x || 'Direct'}</Text>
                </Row>
                <Text size="sm" weight="bold">{Number(item.y).toLocaleString()}</Text>
              </Row>
            ))}
            {(!referrers.data || referrers.data.length === 0) && (
              <Text color="muted" size="sm">No traffic source data for this period.</Text>
            )}
          </div>
        </Panel>
      </Grid>

      <Grid columns={{ base: '1fr', lg: '1fr 1fr 1fr' }} gap="3">
        <Panel>
          <Heading size="base">Top pages</Heading>
          <div className={styles.tableRows}>
            {(topPages.data || []).slice(0, 5).map(item => (
              <Row key={item.x} justifyContent="space-between">
                <Text size="sm" truncate>{item.x || '/'}</Text>
                <Text size="sm" weight="bold">{Number(item.y).toLocaleString()}</Text>
              </Row>
            ))}
            {(!topPages.data || topPages.data.length === 0) && <Text size="sm" color="muted">No page data.</Text>}
          </div>
        </Panel>
        <Panel>
          <Heading size="base">Devices</Heading>
          <div className={styles.sourceRows}>
            {(devices.data || []).slice(0, 5).map((item, index) => (
              <Row key={item.x} justifyContent="space-between" alignItems="center">
                <Row gap="2" alignItems="center">
                  {index === 0 ? <Monitor size={16} /> : index === 1 ? <Smartphone size={16} /> : <Tablet size={16} />}
                  <Text size="sm">{item.x || 'Unknown'}</Text>
                </Row>
                <Text size="sm" weight="bold">{Number(item.y).toLocaleString()}</Text>
              </Row>
            ))}
            {(!devices.data || devices.data.length === 0) && <Text size="sm" color="muted">No device data.</Text>}
          </div>
        </Panel>
        <Panel>
          <Heading size="base">Realtime activity</Heading>
          <Row justifyContent="space-between" alignItems="flex-end" marginTop="3">
            <Column gap="1">
              <Text size="sm" color="muted">Live visitors</Text>
              <Heading size="xl">{realtime.data?.totals?.visitors || 0}</Heading>
            </Column>
            
          </Row>
          <div className={styles.realtimeBars}>
            {(realtime.data?.series?.visitors || []).slice(-20).map((point, index) => (
              <span key={`${point.x}-${index}`} style={{ height: `${Number(point.y) * 6}px` }} />
            ))}
          </div>
        </Panel>
      </Grid>
    </Column>
  );
}
