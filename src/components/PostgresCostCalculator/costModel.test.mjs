import assert from 'node:assert/strict';
import test from 'node:test';
import { compareDiyTime, compareManagedBills, estimatePlan, readNumber } from './costModel.mjs';

test('the published AWS 32 vCPU example includes the Standard subscription once for the fleet', () => {
  const plan = estimatePlan(2);
  const result = compareManagedBills({ currentBill: 8095 * 2, infrastructure: 3557 * 2, plan });

  assert.equal(result.autobaseBill, 7370);
  assert.equal(result.monthlySavings, 8820);
  assert.equal(result.savingsShare, 8820 / 16190);
});

test('the smallest paid plan covers the number of clusters', () => {
  const expected = [[1, 'standard'], [2, 'standard'], [5, 'standard'], [6, 'professional'], [20, 'professional'], [21, 'premium']];
  for (const [clusters, plan] of expected) {
    assert.equal(estimatePlan(clusters).id, plan);
  }
  assert.equal(estimatePlan(null), null);
});

test('managed cost increases and zero-dollar bills remain visible', () => {
  const plan = estimatePlan(1);
  assert.deepEqual(compareManagedBills({ currentBill: 0, infrastructure: 0, plan }), {
    autobaseBill: 256,
    monthlySavings: -256,
    savingsShare: null,
  });
  assert.equal(compareManagedBills({ currentBill: 276.20, infrastructure: 20.20, plan }).monthlySavings, 0);
});

test('DIY scales monthly and annual hours and their value by the engineer count', () => {
  assert.deepEqual(compareDiyTime({ engineers: 1, currentHours: 160, autobaseHours: 15, monthlyEngineerCost: 8500 }), {
    hoursFreed: 145,
    timeValue: 7703.13,
    annualHoursFreed: 1740,
    annualTimeValue: 92437.50,
  });
  assert.deepEqual(compareDiyTime({ engineers: 3, currentHours: 160, autobaseHours: 15, monthlyEngineerCost: 8500 }), {
    hoursFreed: 435,
    timeValue: 23109.38,
    annualHoursFreed: 5220,
    annualTimeValue: 277312.50,
  });
  assert.deepEqual(compareDiyTime({ engineers: 1, currentHours: 15, autobaseHours: 160, monthlyEngineerCost: 8500 }), {
    hoursFreed: -145,
    timeValue: -7703.13,
    annualHoursFreed: -1740,
    annualTimeValue: -92437.50,
  });
});

test('missing quotes or hours remain distinct from zero', () => {
  assert.equal(readNumber('', 100), null);
  assert.equal(readNumber('0', 100), 0);
  assert.equal(readNumber('-1', 100), null);
  assert.equal(readNumber('1.5', 100, { min: 1, integer: true }), null);
  assert.equal(compareManagedBills({ currentBill: 100, infrastructure: null, plan: estimatePlan(1) }), null);
  assert.equal(compareDiyTime({ engineers: 1, currentHours: 5, autobaseHours: null, monthlyEngineerCost: 8000 }), null);
  assert.equal(compareDiyTime({ engineers: null, currentHours: 5, autobaseHours: 0, monthlyEngineerCost: 8000 }), null);
  assert.equal(compareDiyTime({ engineers: 1, currentHours: 1, autobaseHours: 0, monthlyEngineerCost: null }), null);
  assert.equal(compareDiyTime({ engineers: 1, currentHours: 1, autobaseHours: 0, monthlyEngineerCost: 8000 }).timeValue, 50);
});
