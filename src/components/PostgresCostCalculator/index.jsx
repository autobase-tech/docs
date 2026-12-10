import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { INFRASTRUCTURE_COSTS } from '../../infrastructureCosts';
import Assumptions, {
  DEFAULT_RATE,
  NumberField,
  OPERATION_NAMES,
  OperationInputs,
  ScenarioFields,
  US_DBA_RATE,
  WAGE_SOURCE,
} from './Assumptions';
import { compareScaling, estimatePlan, estimateScenario, hoursFromOperations, LIMITS, readNumber } from './costModel.mjs';
import Results, { usd } from './Results';
import ScalingCheckpoint from './ScalingCheckpoint';
import styles from './styles.module.css';

const EXAMPLES = Object.entries(INFRASTRUCTURE_COSTS).flatMap(([size, profile]) =>
  profile.providers.map((provider) => ({
    ...provider,
    id: provider.name.toLowerCase() + '-' + size,
    size,
    label: profile.label,
  })),
);
const DEFAULT_EXAMPLE = 'aws-medium';

const emptyAlternatives = { current: '', optimized: '', autobase: '' };
const initialValues = {
  clusters: '1',
  hosting: 'managed',
  currentBill: '',
  optimizedBill: '',
  autobaseBill: '',
  hours: emptyAlternatives,
  other: emptyAlternatives,
  rate: String(DEFAULT_RATE),
  labor: 'staff',
  minimumPlan: 'standard',
  supportHours: '0',
  optimizedTransition: '',
  autobaseTransition: '',
  optimizedTransitionHours: '',
  autobaseTransitionHours: '',
};

const emptyTasks = OPERATION_NAMES.map(() => ({ count: '', current: '', optimized: '', autobase: '' }));
const emptyScaling = {
  currentCpu: '',
  currentRam: '',
  plannedCpu: '',
  plannedRam: '',
  optimizedCpu: '',
  optimizedRam: '',
  plannedBill: '',
  performanceMultiplier: '',
};

function scalingComparison(values, estimates, optimizedBill) {
  const resource = (key) => readNumber(values[key], LIMITS.resources, { min: 0.01 });
  return compareScaling({
    currentCpu: resource('currentCpu'),
    currentRam: resource('currentRam'),
    plannedCpu: resource('plannedCpu'),
    plannedRam: resource('plannedRam'),
    optimizedCpu: resource('optimizedCpu'),
    optimizedRam: resource('optimizedRam'),
    currentInfrastructure: estimates.current?.infrastructure ?? null,
    plannedInfrastructure: readNumber(values.plannedBill, LIMITS.spend),
    optimizedInfrastructure: readNumber(optimizedBill, LIMITS.spend),
    performanceMultiplier: readNumber(values.performanceMultiplier, LIMITS.performanceMultiplier, { min: 0.01 }),
  });
}

function valueEstimates(values, example, tasks) {
  const clusters = readNumber(values.clusters, LIMITS.clusters, { min: 1, integer: true });
  const rate = readNumber(values.rate, LIMITS.hourlyRate);
  const hourlyBilling = values.labor === 'hourly';
  const supportHours = readNumber(values.supportHours, LIMITS.hours, { empty: 0 });
  const plan = estimatePlan(clusters, values.minimumPlan, supportHours);
  const currentBill = example
    ? (clusters === null ? null : example.managed * clusters)
    : readNumber(values.currentBill, LIMITS.spend);
  const autobaseBill = example
    ? (clusters === null ? null : example.autobase * clusters)
    : readNumber(values.autobaseBill, LIMITS.spend, { empty: values.hosting === 'self-managed' ? currentBill : null });
  const currentHours = readNumber(values.hours.current, LIMITS.hours, { empty: 0 });
  const hours = tasks ? hoursFromOperations(tasks) : {
    current: currentHours,
    optimized: readNumber(values.hours.optimized, LIMITS.hours, { empty: currentHours }),
    autobase: readNumber(values.hours.autobase, LIMITS.hours, { empty: currentHours }),
  };
  const currentOther = readNumber(values.other.current, LIMITS.spend, { empty: 0 });
  const recurring = { rate, hourlyBilling };

  return {
    current: estimateScenario({
      ...recurring,
      infrastructure: currentBill,
      other: currentOther,
      hours: hours?.current ?? null,
      transition: 0,
    }),
    optimized: estimateScenario({
      ...recurring,
      infrastructure: readNumber(values.optimizedBill, LIMITS.spend, { empty: currentBill }),
      other: readNumber(values.other.optimized, LIMITS.spend, { empty: currentOther }),
      hours: hours?.optimized ?? null,
      transition: readNumber(values.optimizedTransition, LIMITS.spend, { empty: 0 }),
      transitionHours: readNumber(values.optimizedTransitionHours, LIMITS.hours, { empty: 0 }),
    }),
    autobase: estimateScenario({
      ...recurring,
      infrastructure: autobaseBill,
      other: readNumber(values.other.autobase, LIMITS.spend, { empty: currentOther }),
      hours: hours?.autobase ?? null,
      transition: readNumber(values.autobaseTransition, LIMITS.spend, { empty: 0 }),
      transitionHours: readNumber(values.autobaseTransitionHours, LIMITS.hours, { empty: 0 }),
      plan,
    }),
  };
}

function Evidence() {
  return (
    <aside className={styles.evidence} aria-label="Autobase background">
      <div>
        <h3>PostgreSQL automation since 2019</h3>
        <p>Autobase grew out of the open-source postgresql_cluster project. Google Cloud references Autobase for automated deployment of highly available PostgreSQL on Google Distributed Cloud air-gapped.</p>
        <ul className={styles.sourceLinks}>
          <li><a href="https://github.com/autobase-tech/autobase#project-status">Project history</a></li>
          <li><a href="https://docs.cloud.google.com/distributed-cloud/hosted/docs/latest/gdcag/solutions/postgres-db-architecture">Google Cloud reference architecture</a></li>
          <li><a href="https://appvision.events/map">European App Stack Map</a></li>
          <li><a href="https://github.com/dhamaniasad/awesome-postgres#high-availability">Awesome Postgres</a></li>
        </ul>
      </div>
      <div>
        <h3>Where PostgreSQL is heading</h3>
        <p>Cloud deployments are driving much of PostgreSQL’s growth. Nearly 45% of organizations running production PostgreSQL in Datadog’s 2026 data had a self-hosted instance. ZAP-Hosting’s one-click Autobase console shows how teams can automate deployments on Linux servers they control.</p>
        <ul className={styles.sourceLinks}>
          <li><a href="https://www.datadoghq.com/state-of-postgres/">Datadog State of Postgres</a></li>
          <li><a href="https://zap-hosting.com/en/help/articles/set-up-autobase-linux-server-high-availability-postgresql-clusters">ZAP-Hosting deployment guide</a></li>
        </ul>
      </div>
    </aside>
  );
}

export default function PostgresCostCalculator() {
  const logo = useBaseUrl('/img/pricing/autobase-calculator-logo.png');
  const economics = useBaseUrl('/Autobase_PostgreSQL_Stack_and_Economics.pdf');
  const support = useBaseUrl('/docs/support');
  const [exampleId, setExampleId] = useState(DEFAULT_EXAMPLE);
  const [values, setValues] = useState(initialValues);
  const [tasks, setTasks] = useState(emptyTasks);
  const [scaling, setScaling] = useState(emptyScaling);
  const [scalingEnabled, setScalingEnabled] = useState(false);
  const [taskMode, setTaskMode] = useState(false);
  const [firstYear, setFirstYear] = useState(false);
  const example = EXAMPLES.find(({ id }) => id === exampleId);
  const estimates = valueEstimates(values, example, taskMode ? tasks : null);
  const scaleUp = scalingEnabled ? scalingComparison(scaling, estimates, values.optimizedBill) : null;

  const update = (key, value) => setValues((previous) => ({ ...previous, [key]: value }));
  const updateScenario = (group, id, value) => setValues((previous) => ({
    ...previous,
    [group]: { ...previous[group], [id]: value },
  }));
  const updateTask = (index, key, value) => setTasks((previous) =>
    previous.map((task, row) => row === index ? { ...task, [key]: value } : task),
  );
  const updateScaling = (key, value) => setScaling((previous) => ({ ...previous, [key]: value }));
  const reset = () => {
    setExampleId(DEFAULT_EXAMPLE);
    setValues(initialValues);
    setTasks(emptyTasks);
    setScaling(emptyScaling);
    setScalingEnabled(false);
    setTaskMode(false);
    setFirstYear(false);
  };

  return (
    <section className={styles.section} aria-labelledby="infrastructure-heading">
      <div className={styles.header}>
        <div>
          <h2 id="infrastructure-heading">PostgreSQL cost calculator</h2>
          <p>Estimate what your PostgreSQL fleet costs today. See what changes with a right-sized setup or with Autobase.</p>
        </div>
        <div className={styles.brand}><img src={logo} alt="Autobase" width="1000" height="1000" /></div>
      </div>
      <div className={styles.workspace}>
        <section className={styles.inputs} aria-labelledby="postgres-cost-inputs">
          <div className={styles.panelHeader}>
            <h3 id="postgres-cost-inputs">Your setup</h3>
            <button type="button" className={styles.quietButton} onClick={reset}>Reset</button>
          </div>
          <div className={styles.twoFields}>
            <label className={styles.field}>
              <span>Cost basis</span>
              <select value={exampleId} onChange={(event) => setExampleId(event.target.value)}>
                <option value="custom">My bills or quotes</option>
                <optgroup label="Published infrastructure examples">
                  {EXAMPLES.map(({ id, name, size }) => (
                    <option key={id} value={id}>{name} · {size[0].toUpperCase() + size.slice(1)}</option>
                  ))}
                </optgroup>
              </select>
            </label>
            <NumberField
              label="Number of clusters"
              value={values.clusters}
              onChange={(value) => update('clusters', value)}
              max={LIMITS.clusters}
              min={1}
              integer
            />
          </div>
          {example ? (
            <div className={styles.example}>
              <strong>{example.name} managed vs. self-hosted</strong>
              <span>One primary and two replicas per cluster. {example.label}.</span>
              <span>{usd.format(example.managed)} managed · {usd.format(example.autobase)} self-hosted per cluster/month</span>
              <a href={economics}>Published infrastructure assumptions</a>
            </div>
          ) : (
            <>
              <label className={styles.field}>
                <span>Current hosting</span>
                <select value={values.hosting} onChange={(event) => update('hosting', event.target.value)}>
                  <option value="managed">Managed PostgreSQL</option>
                  <option value="self-managed">Self-managed PostgreSQL</option>
                </select>
              </label>
              <div className={styles.twoFields}>
                <NumberField
                  label="Current infrastructure bill (USD/mo)"
                  value={values.currentBill}
                  onChange={(value) => update('currentBill', value)}
                  max={LIMITS.spend}
                />
                <NumberField
                  label="Autobase infrastructure bill (USD/mo)"
                  value={values.autobaseBill}
                  onChange={(value) => update('autobaseBill', value)}
                  max={LIMITS.spend}
                  placeholder={values.hosting === 'self-managed' ? 'Same as current' : undefined}
                />
              </div>
              <p className={styles.help}>Use monthly totals for the whole fleet. Include compute, disks, backups, networking and any managed service charge. Use the same availability and recovery targets.</p>
            </>
          )}

          <ScalingCheckpoint
            enabled={scalingEnabled}
            setEnabled={setScalingEnabled}
            values={scaling}
            update={updateScaling}
            optimizedBill={values.optimizedBill}
            updateOptimizedBill={(value) => update('optimizedBill', value)}
          />

          <div className={styles.twoFields}>
            <NumberField label="DBA cost (USD/hr)" value={values.rate} max={LIMITS.hourlyRate} onChange={(value) => update('rate', value)} />
            <label className={styles.field}>
              <span>How DBA time is paid</span>
              <select value={values.labor} onChange={(event) => update('labor', event.target.value)}>
                <option value="staff">Fixed payroll</option>
                <option value="hourly">Billed by the hour</option>
              </select>
            </label>
          </div>
          <div className={styles.rateReference}>
            <button className={styles.quietButton} type="button" onClick={() => update('rate', String(US_DBA_RATE))}>
              Use U.S. DBA wage reference
            </button>
            <span>{'$'}{US_DBA_RATE.toFixed(2)}/h before benefits</span>
          </div>
          {taskMode ? (
            <p className={styles.help}>Monthly team hours are calculated from the operations below.</p>
          ) : (
            <>
              <ScenarioFields title="DBA hours per month" values={values.hours} update={(id, value) => updateScenario('hours', id, value)} suffix="hours" max={LIMITS.hours} />
              <p className={styles.help}>Include hands-on work across the fleet. Blank alternatives use the same hours as today.</p>
            </>
          )}
          <Assumptions values={values} update={update} updateScenario={updateScenario} showOptimizedBill={!scalingEnabled} />
          <OperationInputs taskMode={taskMode} setTaskMode={setTaskMode} tasks={tasks} updateTask={updateTask} />
        </section>
        <Results estimates={estimates} scaleUp={scaleUp} firstYear={firstYear} setFirstYear={setFirstYear} hourlyBilling={values.labor === 'hourly'} />
      </div>

      <details className={styles.method}>
        <summary>Sources and calculation method</summary>
        <div className={styles.disclosureBody}>
          <p>Published cloud examples cover one primary and two replicas and scale with the number of identical clusters. Use bills or quotes for current regional, instance and contract prices. All estimates use USD.</p>
          <p>Total monthly cost includes infrastructure, other bills, DBA time, and applicable platform and support fees. Year one adds transition costs once. Cash payback uses recurring reductions in bills and hourly fees. The calculator selects the lowest-cost Autobase plan that meets the cluster count, support response and entered DBA hours.</p>
          <p>The scaling checkpoint does not convert vCPU, RAM or a speed multiplier into dollar savings. Resource ratios are diagnostic context. The TCO changes only when you enter an actual monthly bill or a like-for-like quote after testing the same workload and resilience targets.</p>
          <p>The Autobase example uses $8,500 per 160 engineering hours. The U.S. wage reference divides the May 2025 BLS median DBA wage of $104,620 by 2,080 hours. Both rates are editable. Use your fully loaded company cost or contractor rate for your estimate.</p>
          <ul className={styles.sourceLinks}>
            <li><a href={economics}>Autobase economics report</a></li>
            <li><a href={WAGE_SOURCE}>U.S. Bureau of Labor Statistics</a></li>
            <li><a href="https://www.postgresql.org/docs/current/using-explain.html">PostgreSQL query-plan guide</a></li>
            <li><a href="https://www.postgresql.org/docs/current/pgstatstatements.html">PostgreSQL workload statistics</a></li>
            <li><a href={support}>Autobase support terms</a></li>
          </ul>
        </div>
      </details>
      <Evidence />
    </section>
  );
}
