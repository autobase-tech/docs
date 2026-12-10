import { AUTOBASE_PLANS } from '../../autobasePlans.mjs';

export const LIMITS = {
  clusters: 100_000,
  spend: 100_000_000,
  engineers: 10_000,
  hours: 1_000,
};

export const MONTHS_PER_YEAR = 12;
export const WORK_HOURS_PER_MONTH = 160;

function money(amount) {
  const rounded = Math.round(Math.abs(amount) * 100) / 100;
  return amount < 0 && rounded > 0 ? -rounded : rounded;
}

export function readNumber(value, maximum, { min = 0, integer = false } = {}) {
  if (value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > maximum) return null;
  if (integer && !Number.isInteger(number)) return null;
  return number;
}

export function estimatePlan(clusters) {
  if (clusters === null) return null;

  return AUTOBASE_PLANS.find((plan) => plan.price > 0 && clusters <= plan.maxClusters);
}

export function compareManagedBills({ currentBill, infrastructure, plan }) {
  if (currentBill === null || infrastructure === null || !plan) return null;

  const autobaseBill = money(infrastructure + plan.price);
  const monthlySavings = money(currentBill - autobaseBill);
  return {
    autobaseBill,
    monthlySavings,
    savingsShare: currentBill > 0 ? monthlySavings / currentBill : null,
  };
}

export function compareDiyTime({ engineers, currentHours, autobaseHours, monthlyEngineerCost }) {
  if ([engineers, currentHours, autobaseHours, monthlyEngineerCost].includes(null)) return null;

  const hoursFreed = engineers * (currentHours - autobaseHours);
  const rate = monthlyEngineerCost / WORK_HOURS_PER_MONTH;
  return {
    hoursFreed,
    timeValue: money(hoursFreed * rate),
    annualHoursFreed: hoursFreed * MONTHS_PER_YEAR,
    annualTimeValue: money(hoursFreed * MONTHS_PER_YEAR * rate),
  };
}
