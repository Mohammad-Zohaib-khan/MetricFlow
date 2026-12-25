import { describe, expect, test } from 'vitest';
import { calculateKpi, calculatePercentageChange, evaluateThresholdAlert } from './weekly-kpi';

describe('weekly KPI calculations', () => {
  test('handles positive and negative percentage changes', () => {
    expect(calculatePercentageChange(120, 100)).toBe(20);
    expect(calculatePercentageChange(80, 100)).toBe(-20);
  });

  test('handles zero previous values without Infinity', () => {
    expect(calculatePercentageChange(10, 0)).toBeNull();
    expect(calculateKpi({ key: 'visitors', label: 'Visitors', current: 10, previous: 0, unit: 'count' }).alertStatus).toBe('new');
  });

  test('uses percentage points for rates', () => {
    const kpi = calculateKpi({
      key: 'bounce',
      label: 'Bounce rate',
      current: 62,
      previous: 57,
      unit: 'percentage-point',
    });
    expect(kpi.absoluteChange).toBe(5);
    expect(kpi.percentagePointChange).toBe(5);
  });

  test('evaluates threshold boundaries inclusively', () => {
    const decrease = calculateKpi({ key: 'visitors', label: 'Visitors', current: 80, previous: 100, unit: 'count' });
    const bounceIncrease = calculateKpi({ key: 'bounce', label: 'Bounce rate', current: 60, previous: 55, unit: 'percentage-point' });
    expect(evaluateThresholdAlert(decrease, 20, 'decline')).toBe(true);
    expect(evaluateThresholdAlert(bounceIncrease, 5, 'increase')).toBe(true);
  });
});
