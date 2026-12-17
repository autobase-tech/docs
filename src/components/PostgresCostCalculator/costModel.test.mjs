import assert from 'node:assert/strict';
import test from 'node:test';
import { INFRASTRUCTURE_COSTS } from '../../infrastructureCosts.mjs';
import { compareDiyTime, compareManagedBills, estimatePlan, readNumber } from './costModel.mjs';

test('AWS examples use the published On-Demand rates for three nodes', () => {
  const expected = {
    small: { managed: 2136.20, autobase: 1183.01 },
    medium: { managed: 8208.81, autobase: 3957.79 },
    large: { managed: 34881.19, autobase: 16544.98 },
  };
  for (const [size, profile] of Object.entries(INFRASTRUCTURE_COSTS)) {
    const { managed, autobase } = profile.providers.find(({ name }) => name === 'AWS');
    assert.deepEqual({ managed, autobase }, expected[size], size);
  }
});

test('the published AWS 32 vCPU example includes the Standard subscription once for the fleet', () => {
  const plan = estimatePlan(2);
  const aws = INFRASTRUCTURE_COSTS.medium.providers.find(({ name }) => name === 'AWS');
  const result = compareManagedBills({ currentBill: aws.managed * 2, infrastructure: aws.autobase * 2, plan });

  assert.equal(result.autobaseBill, 8171.58);
  assert.equal(result.monthlySavings, 8246.04);
  assert.equal(result.savingsShare, 8246.04 / 16417.62);
});

test('Azure examples bill Premium SSD and Standard SSD LRS capacity tiers for three nodes', () => {
  const expected = {
    small: { managed: 1735.92, autobase: 997.77, diskTier: 'E20' },
    medium: { managed: 6590.40, autobase: 3762.87, diskTier: 'E30' },
    large: { managed: 31932.48, autobase: 17592.90, diskTier: 'E70' },
  };
  for (const [size, profile] of Object.entries(INFRASTRUCTURE_COSTS)) {
    const { managed, autobase, diskTier } = profile.providers.find(({ name }) => name === 'Azure');
    assert.deepEqual({ managed, autobase, diskTier }, expected[size], size);
  }
});

test('Google Cloud examples price high availability with two readable replicas', () => {
  const expected = {
    small: { managed: 1958.85, autobase: 1138.04, vmInstance: 'c3-standard-8' },
    medium: { managed: 9599.98, autobase: 5378.98, vmInstance: 'c3-standard-44' },
    large: { managed: 24770.53, autobase: 14935.87, vmInstance: 'c3-standard-88' },
  };
  for (const [size, profile] of Object.entries(INFRASTRUCTURE_COSTS)) {
    const { managed, autobase, vmInstance } = profile.providers.find(({ name }) => name === 'GCP');
    assert.deepEqual({ managed, autobase, vmInstance }, expected[size], size);
  }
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
