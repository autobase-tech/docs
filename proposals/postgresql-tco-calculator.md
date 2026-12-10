# PostgreSQL cost calculator

The calculator at /pricing#infrastructure-heading compares the current setup, an optimized version of that setup, and an Autobase deployment. Keep the workload, availability, backup retention and recovery targets comparable across scenarios.

Enter total monthly fleet bills in USD or select one of the site's published three-node infrastructure examples. Enter DBA hours directly or estimate them from operation frequency and hands-on time. Apply quoted changes to infrastructure, software, support or staffing to model an efficiency improvement.

The optional scale-up checkpoint compares current resources, a planned CPU/RAM upgrade and a measured right-sized result after query, index and configuration work. It shows resource ratios and an optional measured speed change, but it never converts those ratios into financial savings. Only the entered monthly scale-up and right-sized bills affect the cost comparison. The included 8→32→4 vCPU Airflow case is explicitly labeled as one illustrative case rather than a market benchmark.

The result includes monthly and first-year costs, cash spending, DBA time and transition payback. The Autobase estimate uses the lowest-cost eligible plan for the cluster count, required support response and supplied DBA hours. First-year cost includes one-time work such as migration and parallel operation.

## Local review

Run the site with Node.js 24 and open http://localhost:3000/pricing#infrastructure-heading.

~~~sh
corepack yarn install --frozen-lockfile
corepack yarn start
~~~

Check the calculation model and the production build.

~~~sh
node --test src/components/PostgresCostCalculator/costModel.test.mjs
corepack yarn build
~~~
