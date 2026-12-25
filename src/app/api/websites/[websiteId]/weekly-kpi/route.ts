import { z } from 'zod';
import { startOfDay, subDays, addDays } from 'date-fns';
import { fromZonedTime, toZonedTime } from 'date-fns-tz';
import { filterParams, timezoneParam } from '@/lib/schema';
import { getQueryFilters, parseRequest } from '@/lib/request';
import { json, unauthorized } from '@/lib/response';
import { canViewWebsiteSection } from '@/permissions';
import { getWebsiteStats } from '@/queries/sql';
import { getWebsiteEventStats } from '@/queries/sql/events/getWebsiteEventStats';
import { getWebsite } from '@/queries/prisma';
import { calculateKpi, evaluateThresholdAlert } from '@/lib/weekly-kpi';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ websiteId: string }> },
) {
  const schema = z.object({
    weekEndAt: z.coerce.number().int().positive().optional(),
    timezone: timezoneParam.optional(),
    visitorDeclineThreshold: z.coerce.number().min(0).max(100).optional(),
    eventDeclineThreshold: z.coerce.number().min(0).max(100).optional(),
    bounceIncreaseThreshold: z.coerce.number().min(0).max(100).optional(),
    ...filterParams,
  });

  const { auth, query, error } = await parseRequest(request, schema);
  if (error) return error();

  const { websiteId } = await params;
  const website = await getWebsite(websiteId);
  if (!website || website.deletedAt) {
    return unauthorized();
  }
  if (!(await canViewWebsiteSection(auth, websiteId, 'overview'))) {
    return unauthorized();
  }

  const timezone = query.timezone || 'UTC';
  const today = startOfDay(toZonedTime(query.weekEndAt ?? Date.now(), timezone));
  const exclusiveEnd = query.weekEndAt ? addDays(today, 1) : today;
  const currentEnd = new Date(+fromZonedTime(exclusiveEnd, timezone) - 1);
  const currentStart = fromZonedTime(subDays(exclusiveEnd, 7), timezone);
  const previousEnd = new Date(+currentStart - 1);
  const previousStart = fromZonedTime(subDays(exclusiveEnd, 14), timezone);

  const filters = await getQueryFilters(
    {
      ...query,
      timezone,
      startAt: +currentStart,
      endAt: +currentEnd,
    },
    websiteId,
  );

  const [currentStats, previousStats, currentEvents, previousEvents] = await Promise.all([
    getWebsiteStats(websiteId, filters),
    getWebsiteStats(websiteId, { ...filters, startDate: previousStart, endDate: previousEnd }),
    getWebsiteEventStats(websiteId, filters),
    getWebsiteEventStats(websiteId, { ...filters, startDate: previousStart, endDate: previousEnd }),
  ]);

  const current = currentStats as unknown as {
    pageviews: number;
    visitors: number;
    visits: number;
    bounces: number;
    totaltime: number;
  };
  const previous = previousStats as unknown as {
    pageviews: number;
    visitors: number;
    visits: number;
    bounces: number;
    totaltime: number;
  };
  const currentEvent = currentEvents as unknown as { events: number };
  const previousEvent = previousEvents as unknown as { events: number };

  const currentPageviews = Number(current.pageviews);
  const currentVisitors = Number(current.visitors);
  const currentVisits = Number(current.visits);
  const currentBounces = Number(current.bounces);
  const currentTotalTime = Number(current.totaltime);
  const previousPageviews = Number(previous.pageviews);
  const previousVisitors = Number(previous.visitors);
  const previousVisits = Number(previous.visits);
  const previousBounces = Number(previous.bounces);
  const previousTotalTime = Number(previous.totaltime);
  const currentEventCount = Number(currentEvent.events);
  const previousEventCount = Number(previousEvent.events);

  const bounceCurrent = currentVisits ? (Math.min(currentBounces, currentVisits) / currentVisits) * 100 : 0;
  const bouncePrevious = previousVisits
    ? (Math.min(previousBounces, previousVisits) / previousVisits) * 100
    : 0;
  const durationCurrent = currentVisits ? currentTotalTime / currentVisits : 0;
  const durationPrevious = previousVisits ? previousTotalTime / previousVisits : 0;

  const kpis = [
    calculateKpi({ key: 'visitors', label: 'Visitors', current: currentVisitors, previous: previousVisitors, unit: 'count' }),
    calculateKpi({ key: 'pageviews', label: 'Page views', current: currentPageviews, previous: previousPageviews, unit: 'count' }),
    calculateKpi({ key: 'sessions', label: 'Sessions', current: currentVisits, previous: previousVisits, unit: 'count' }),
    calculateKpi({ key: 'bounceRate', label: 'Bounce rate', current: bounceCurrent, previous: bouncePrevious, unit: 'percentage-point' }),
    calculateKpi({ key: 'visitDuration', label: 'Average visit duration', current: durationCurrent, previous: durationPrevious, unit: 'seconds' }),
    calculateKpi({ key: 'customEvents', label: 'Custom events', current: currentEventCount, previous: previousEventCount, unit: 'count' }),
  ];

  const visitorDecline = query.visitorDeclineThreshold ?? 20;
  const eventDecline = query.eventDeclineThreshold ?? 20;
  const bounceIncrease = query.bounceIncreaseThreshold ?? 5;

  const alerts = kpis
    .map(kpi => {
      const active =
        kpi.key === 'visitors'
          ? evaluateThresholdAlert(kpi, visitorDecline, 'decline')
          : kpi.key === 'customEvents'
            ? evaluateThresholdAlert(kpi, eventDecline, 'decline')
            : kpi.key === 'bounceRate'
              ? evaluateThresholdAlert(kpi, bounceIncrease, 'increase')
              : false;
      return active ? { key: kpi.key, label: kpi.label, message: `${kpi.label} crossed its configured threshold.` } : null;
    })
    .filter(Boolean);

  const insights = kpis.filter(kpi => kpi.percentageChange !== null).slice(0, 3).map(kpi => kpi.insight);

  return json({
    period: {
      startAt: +currentStart,
      endAt: +currentEnd,
      previousStartAt: +previousStart,
      previousEndAt: +previousEnd,
      timezone,
    },
    kpis,
    alerts,
    insights,
  });
}
