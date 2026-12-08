import { describe, expect, it } from 'vitest';
import { PLANS } from '@aso/shared';
import { planLimitMessage } from '../src/lib/action-state';
import { planLabel, plural } from '../src/i18n/app-format';
import { app } from '../src/i18n/messages/en/app';

describe('planLimitMessage', () => {
  it('maps database plan_limit errors to localized messages', () => {
    const t = app.actions;
    expect(planLimitMessage({ message: 'plan_limit:keywords' }, t)).toBe(t.limitKeywords);
    expect(planLimitMessage({ message: 'x plan_limit:apps' }, t)).toBe(t.limitApps);
    expect(planLimitMessage({ message: 'plan_limit:competitors' }, t)).toBe(t.limitCompetitors);
    expect(planLimitMessage({ message: 'other error' }, t)).toBeNull();
    expect(planLimitMessage(null, t)).toBeNull();
  });
});

describe('plural', () => {
  it('picks one/other and fills placeholders', () => {
    expect(plural('en', app.dashboard.appsHint, 1)).toBe('1 app');
    expect(plural('en', app.dashboard.appsHint, 3)).toBe('3 apps');
    expect(plural('en', app.actions.appLimit, 1, { plan: 'Pro' })).toBe('The Pro plan includes 1 app.');
    expect(plural('ja', { one: '{n} x', other: '{n} y' }, 1)).toBe('1 y');
  });
});

describe('planLabel', () => {
  it('localizes plan names by id', () => {
    expect(planLabel(PLANS.pro, app.plans)).toBe(app.plans.pro);
  });
});
