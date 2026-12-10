# PostgreSQL cost calculator

The calculator at /pricing#infrastructure-heading has two scenarios based on how the visitor runs PostgreSQL today.

- **Managed** compares the current managed bill with self-hosted infrastructure plus the lowest-priced paid Autobase plan for the entered cluster count. Visitors can use the published examples for identical three-node clusters or their own fleet bills. Use comparable workloads, availability, backup retention and recovery targets. The results group today's bill apart from the bill with Autobase and end with the difference.
- **Self-managed** uses the number of engineers, average monthly hours per engineer before and after the switch, and an editable monthly cost per engineer. The calculation uses 160 working hours per month to value each hour and deducts the selected Autobase subscription from the annual value of freed time. The starting example uses Premium and one engineer at $8,500 per month, with 160 hours today and 15 hours with Autobase.

Both scenarios show monthly and annual results, including increases when the expected bill or team hours are higher. Annual estimates use 12 months. All prices are in USD.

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
