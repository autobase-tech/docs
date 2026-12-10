import { AUTOBASE_PLANS, EXTRA_DBA_HOUR_PRICE } from '../../autobasePlans.mjs';

export const LIMITS = {
  clusters: 100_000,
  spend: 100_000_000,
  hours: 1_000_000,
  hourlyRate: 100_000,
  occurrences: 100_000,
  minutes: 10_000,
  resources: 1_000_000,
  performanceMultiplier: 100_000,
};

const money = (amount) => Math.round(amount * 100) / 100;

export function readNumber(value, maximum, { min = 0, integer = false, empty = null } = {}) {
  if (value === '') return empty;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > maximum) return null;
  if (integer && !Number.isInteger(number)) return null;
  return number;
}

export function estimatePlan(clusters, minimumPlanId, supportHours) {
  if (clusters === null || supportHours === null) return null;

  const minimumLevel = AUTOBASE_PLANS.findIndex(({ id }) => id === minimumPlanId);
  const candidates = AUTOBASE_PLANS
    .filter((plan, level) => (
      level >= minimumLevel &&
      clusters <= plan.maxClusters &&
      (plan.includedHours > 0 || supportHours === 0)
    ))
    .map((plan) => {
      const extraHours = Math.max(0, supportHours - plan.includedHours);
      const extraCost = money(extraHours * EXTRA_DBA_HOUR_PRICE);
      return { ...plan, extraHours, extraCost, recurringCost: plan.price + extraCost };
    });

  return candidates.reduce((best, plan) => (plan.recurringCost < best.recurringCost ? plan : best));
}

export function hoursFromOperations(operations) {
  const totals = { current: 0, optimized: 0, autobase: 0 };
  for (const task of operations) {
    const count = readNumber(task.count, LIMITS.occurrences, { empty: 0 });
    if (count === null) return null;
    if (count === 0) continue;

    const current = readNumber(task.current, LIMITS.minutes);
    const optimized = readNumber(task.optimized, LIMITS.minutes, { empty: current });
    const autobase = readNumber(task.autobase, LIMITS.minutes, { empty: current });
    if ([current, optimized, autobase].includes(null)) return null;

    totals.current += count * (current / 60);
    totals.optimized += count * (optimized / 60);
    totals.autobase += count * (autobase / 60);
  }
  return totals;
}

export function estimateScenario({ infrastructure, other, hours, rate, hourlyBilling, transition, transitionHours = 0, plan }) {
  if ([infrastructure, other, hours, rate, transition, transitionHours, plan].includes(null)) return null;

  const labor = money(hours * rate);
  const estimatedBill = money(infrastructure + other + (plan?.recurringCost ?? 0));
  const monthlySpend = money(estimatedBill + (hourlyBilling ? labor : 0));
  const monthlyTotal = money(estimatedBill + labor);
  const transitionLabor = money(transitionHours * rate);
  const transitionSpend = money(transition + (hourlyBilling ? transitionLabor : 0));
  const transitionTotal = money(transition + transitionLabor);

  return {
    infrastructure,
    other,
    hours,
    labor,
    monthlySpend,
    monthlyTotal,
    transitionSpend,
    transitionTotal,
    plan,
    firstYearTotal: money(monthlyTotal * 12 + transitionTotal),
  };
}

export function compareToCurrent(current, option) {
  if (!current || !option) return null;

  const monthlySavings = money(current.monthlySpend - option.monthlySpend);
  return {
    monthlySavings,
    firstYearSavings: money(monthlySavings * 12 - option.transitionSpend),
    hoursFreed: current.hours - option.hours,
    paybackMonths: monthlySavings > 0 ? option.transitionSpend / monthlySavings : null,
  };
}

export function compareScaling({
  currentCpu,
  currentRam,
  plannedCpu,
  plannedRam,
  optimizedCpu,
  optimizedRam,
  currentInfrastructure,
  plannedInfrastructure,
  optimizedInfrastructure,
  performanceMultiplier,
}) {
  const resourceValues = [currentCpu, currentRam, plannedCpu, plannedRam, optimizedCpu, optimizedRam];
  const resources = resourceValues.every((value) => Number.isFinite(value) && value > 0)
    ? {
      plannedCpuVsCurrent: plannedCpu / currentCpu,
      plannedRamVsCurrent: plannedRam / currentRam,
      optimizedCpuVsCurrent: optimizedCpu / currentCpu,
      optimizedRamVsCurrent: optimizedRam / currentRam,
      optimizedCpuVsPlanned: optimizedCpu / plannedCpu,
      optimizedRamVsPlanned: optimizedRam / plannedRam,
    }
    : null;
  const scaleQuotes = [plannedInfrastructure, optimizedInfrastructure];
  const costs = scaleQuotes.every((value) => Number.isFinite(value) && value >= 0)
    ? {
      plannedInfrastructure,
      optimizedInfrastructure,
      avoidedVsPlanned: money(plannedInfrastructure - optimizedInfrastructure),
      optimizedVsCurrent: Number.isFinite(currentInfrastructure) && currentInfrastructure >= 0
        ? money(currentInfrastructure - optimizedInfrastructure)
        : null,
    }
    : null;
  const measuredPerformance = Number.isFinite(performanceMultiplier) && performanceMultiplier > 0
    ? performanceMultiplier
    : null;

  if (!resources && !costs && measuredPerformance === null) return null;
  return { resources, costs, performanceMultiplier: measuredPerformance };
}
