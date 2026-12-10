import assert from 'node:assert/strict';
import test from 'node:test';
import { compareScaling, compareToCurrent, estimatePlan, estimateScenario, hoursFromOperations, readNumber } from './costModel.mjs';

function scenario(overrides) {
  return estimateScenario({
    infrastructure: 0,
    other: 0,
    hours: 0,
    rate: 0,
    hourlyBilling: false,
    transition: 0,
    ...overrides,
  });
}

test('the published AWS medium example includes the Standard subscription once', () => {
  const current = scenario({ infrastructure: 8095 });
  const option = scenario({ infrastructure: 3557, plan: estimatePlan(1, 'standard', 0) });
  assert.equal(option.monthlyTotal, 3813);
  assert.equal(option.firstYearTotal, 45756);
  assert.equal(compareToCurrent(current, option).firstYearSavings, 51384);
});

test('the selected plan covers all clusters and the minimum response time', () => {
  const expected = [[2, 'starter'], [3, 'standard'], [5, 'standard'], [6, 'professional'], [20, 'professional'], [21, 'premium']];
  for (const [clusters, plan] of expected) {
    assert.equal(estimatePlan(clusters, 'starter', 0).id, plan);
  }
  assert.equal(estimatePlan(1, 'premium', 0).price, 4096);
  assert.equal(estimatePlan(null, 'standard', 0), null);
});

test('support allowances and overages can make a higher plan cheaper', () => {
  const standard = estimatePlan(1, 'starter', 2);
  assert.equal(standard.id, 'standard');
  assert.equal(standard.extraCost, 300);

  const professional = estimatePlan(1, 'standard', 5);
  assert.equal(professional.id, 'professional');
  assert.equal(professional.recurringCost, 1024);

  const premium = estimatePlan(21, 'starter', 16);
  assert.equal(premium.recurringCost, 4396);
});

test('fixed payroll time affects total cost without creating cash savings', () => {
  const current = scenario({ infrastructure: 1000, hours: 20, rate: 50 });
  const option = scenario({ infrastructure: 1000, hours: 10, rate: 50, transition: 250 });
  assert.equal(current.monthlyTotal - option.monthlyTotal, 500);
  assert.deepEqual(compareToCurrent(current, option), {
    monthlySavings: 0,
    firstYearSavings: -250,
    hoursFreed: 10,
    paybackMonths: null,
  });
});

test('billable time affects cash payback and transition costs occur once', () => {
  const recurring = { infrastructure: 1000, rate: 50, hourlyBilling: true };
  const current = scenario({ ...recurring, hours: 20 });
  const option = scenario({ ...recurring, hours: 10, transition: 2000 });
  assert.equal(option.firstYearTotal, 20000);
  assert.equal(compareToCurrent(current, option).paybackMonths, 4);
  assert.equal(compareToCurrent(current, option).firstYearSavings, 4000);
});

test('one-time DBA labor enters cash payback only when billed by the hour', () => {
  const current = scenario({ infrastructure: 1000 });
  const oneTime = { infrastructure: 900, rate: 50, transition: 200, transitionHours: 10 };
  const staff = scenario(oneTime);
  const hourly = scenario({ ...oneTime, hourlyBilling: true });
  assert.equal(staff.firstYearTotal, 11500);
  assert.equal(hourly.firstYearTotal, staff.firstYearTotal);
  assert.equal(compareToCurrent(current, staff).paybackMonths, 2);
  assert.equal(compareToCurrent(current, hourly).paybackMonths, 7);
});

test('cost increases are preserved', () => {
  const current = scenario({ infrastructure: 100 });
  const option = scenario({ infrastructure: 100, plan: estimatePlan(1, 'standard', 0) });
  assert.equal(compareToCurrent(current, option).monthlySavings, -256);
  assert.equal(compareToCurrent(current, option).firstYearSavings, -3072);
  assert.equal(compareToCurrent(current, option).paybackMonths, null);
});

test('operations use hands-on time and retain current timings for blank alternatives', () => {
  assert.deepEqual(hoursFromOperations([
    { count: '2', current: '60', optimized: '', autobase: '30' },
    { count: '0.5', current: '120', optimized: '60', autobase: '0' },
  ]), { current: 3, optimized: 2.5, autobase: 1 });
  assert.equal(hoursFromOperations([{ count: '1', current: '', optimized: '', autobase: '' }]), null);
});

test('missing quotes, zero and invalid amounts remain distinct', () => {
  assert.equal(readNumber('', 100), null);
  assert.equal(readNumber('0', 100), 0);
  assert.equal(readNumber('-1', 100), null);
  assert.equal(readNumber('1.5', 100, { min: 1, integer: true }), null);
  assert.equal(scenario({ infrastructure: null }), null);
  assert.equal(compareToCurrent(null, scenario({})), null);
});

test('scale-up resources stay separate from bill-based savings', () => {
  const comparison = compareScaling({
    currentCpu: 8,
    currentRam: 8,
    plannedCpu: 32,
    plannedRam: 16,
    optimizedCpu: 4,
    optimizedRam: 4,
    currentInfrastructure: 1000,
    plannedInfrastructure: 3000,
    optimizedInfrastructure: 750,
    performanceMultiplier: 10,
  });

  assert.deepEqual(comparison.resources, {
    plannedCpuVsCurrent: 4,
    plannedRamVsCurrent: 2,
    optimizedCpuVsCurrent: 0.5,
    optimizedRamVsCurrent: 0.5,
    optimizedCpuVsPlanned: 0.125,
    optimizedRamVsPlanned: 0.25,
  });
  assert.deepEqual(comparison.costs, {
    plannedInfrastructure: 3000,
    optimizedInfrastructure: 750,
    avoidedVsPlanned: 2250,
    optimizedVsCurrent: 250,
  });
  assert.equal(comparison.performanceMultiplier, 10);
});

test('resource ratios alone never invent financial savings', () => {
  const comparison = compareScaling({
    currentCpu: 8,
    currentRam: 8,
    plannedCpu: 32,
    plannedRam: 16,
    optimizedCpu: 4,
    optimizedRam: 4,
    currentInfrastructure: null,
    plannedInfrastructure: null,
    optimizedInfrastructure: null,
    performanceMultiplier: null,
  });
  assert.ok(comparison.resources);
  assert.equal(comparison.costs, null);
});

test('scale-up and right-sized quotes can be compared before a current bill is entered', () => {
  const comparison = compareScaling({
    currentCpu: null,
    currentRam: null,
    plannedCpu: null,
    plannedRam: null,
    optimizedCpu: null,
    optimizedRam: null,
    currentInfrastructure: null,
    plannedInfrastructure: 3000,
    optimizedInfrastructure: 1250,
    performanceMultiplier: null,
  });
  assert.equal(comparison.costs.avoidedVsPlanned, 1750);
  assert.equal(comparison.costs.optimizedVsCurrent, null);
});

test('a right-sized quote above the scale-up quote remains a cost increase', () => {
  const comparison = compareScaling({
    currentCpu: null,
    currentRam: null,
    plannedCpu: null,
    plannedRam: null,
    optimizedCpu: null,
    optimizedRam: null,
    currentInfrastructure: 900,
    plannedInfrastructure: 1000,
    optimizedInfrastructure: 1200,
    performanceMultiplier: null,
  });
  assert.equal(comparison.costs.avoidedVsPlanned, -200);
  assert.equal(comparison.costs.optimizedVsCurrent, -300);
});
