export type KpiUnit = 'count' | 'percent' | 'percentage-point' | 'seconds';

export interface KpiComparisonInput {
  key: string;
  label: string;
  current: number;
  previous: number;
  unit: KpiUnit;
  reverseColor?: boolean;
}

export interface KpiComparison {
  key: string;
  label: string;
  current: number;
  previous: number;
  absoluteChange: number;
  percentageChange: number | null;
  percentagePointChange: number | null;
  unit: KpiUnit;
  direction: 'up' | 'down' | 'flat';
  alertStatus: 'none' | 'new' | 'unavailable';
  insight: string;
}

export function calculatePercentageChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return null;
  }
  return ((current - previous) / previous) * 100;
}

export function calculateKpi(input: KpiComparisonInput): KpiComparison {
  const absoluteChange = input.current - input.previous;
  const percentageChange =
    input.unit === 'count' || input.unit === 'seconds'
      ? calculatePercentageChange(input.current, input.previous)
      : null;
  const percentagePointChange =
    input.unit === 'percent' || input.unit === 'percentage-point'
      ? absoluteChange
      : null;

  const direction = absoluteChange > 0 ? 'up' : absoluteChange < 0 ? 'down' : 'flat';
  let alertStatus: KpiComparison['alertStatus'] = 'none';
  let insight = `${input.label} is unchanged.`;

  if (input.previous === 0 && input.current > 0) {
    alertStatus = 'new';
    insight = `${input.label} recorded new activity during the current period.`;
  } else if (input.previous === 0) {
    alertStatus = 'unavailable';
    insight = `${input.label} has no previous-period comparison.`;
  } else if (direction === 'up') {
    insight = `${input.label} increased compared with the previous period.`;
  } else if (direction === 'down') {
    insight = `${input.label} decreased compared with the previous period.`;
  }

  return {
    key: input.key,
    label: input.label,
    current: input.current,
    previous: input.previous,
    absoluteChange,
    percentageChange,
    percentagePointChange,
    unit: input.unit,
    direction,
    alertStatus,
    insight,
  };
}

export function evaluateThresholdAlert(
  kpi: KpiComparison,
  threshold: number,
  mode: 'decline' | 'increase',
): boolean {
  if (!Number.isFinite(threshold) || threshold < 0) {
    return false;
  }

  if (kpi.unit === 'percentage-point') {
    return mode === 'increase'
      ? (kpi.percentagePointChange ?? 0) >= threshold
      : (kpi.percentagePointChange ?? 0) <= -threshold;
  }

  const percentage = kpi.percentageChange;
  if (percentage === null) {
    return false;
  }
  return mode === 'decline'
    ? percentage <= -threshold
    : percentage >= threshold;
}
