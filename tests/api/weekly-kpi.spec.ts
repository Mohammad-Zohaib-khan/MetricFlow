import { expect, test } from './fixtures';
import { UNKNOWN_UUID } from './helpers/constants';

test.describe('Weekly KPI Summary', () => {
  test('returns deterministic KPI structure and enforces website access', async ({
    admin,
    viewer,
    seed,
  }) => {
    const response = await admin.get(
      `/api/websites/${seed.website.id}/weekly-kpi`,
      {
        params: {
          timezone: 'UTC',
          weekEndAt: Date.now(),
          visitorDeclineThreshold: 20,
          eventDeclineThreshold: 20,
          bounceIncreaseThreshold: 5,
        },
      },
    );
    const denied = await viewer.get(
      `/api/websites/${seed.website.id}/weekly-kpi`,
      { params: { timezone: 'UTC' } },
    );
    const unknown = await admin.get(
      `/api/websites/${UNKNOWN_UUID}/weekly-kpi`,
      { params: { timezone: 'UTC' } },
    );
    const invalidThreshold = await admin.get(
      `/api/websites/${seed.website.id}/weekly-kpi`,
      { params: { timezone: 'UTC', visitorDeclineThreshold: 101 } },
    );

    expect(response.status).toBe(200);
    expect(response.body.kpis).toHaveLength(6);
    expect(response.body.kpis.map((kpi: { key: string }) => kpi.key)).toEqual([
      'visitors',
      'pageviews',
      'sessions',
      'bounceRate',
      'visitDuration',
      'customEvents',
    ]);
    expect(response.body.period.previousStartAt).toBeLessThan(response.body.period.previousEndAt);
    expect(response.body.period.previousEndAt).toBeLessThan(response.body.period.startAt);
    expect(denied.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(invalidThreshold.status).toBe(400);
  });
});
