# "Always on duty" homepage

The homepage of autobase.tech. The code is in `src/components/OnDuty`, the character in `src/components/AB1`. /on-duty, the address of the prototype, redirects to the homepage.

/platform, /pricing and /black-friday share the look of the homepage: header, menu, footer, titles and buttons are in `src/components/Site`, and their colors and fonts are in the "Site pages" block of `src/css/custom.css`. /platform describes the product and does not repeat the homepage.

## How it works

The drawer has five tabs, each with its own address:

| Tab | Address | What the visitor does |
|---|---|---|
| Overview | `/#how-it-works` | Creates databases, one by one, from AB-1's tray |
| Failover | `/#failover` | Pulls the plug on the primary |
| Backups | `/#backups` | Drops a table and picks the moment to restore |
| Upgrades | `/#upgrades` | Starts a minor upgrade |
| Scaling | `/#scaling` | Adds a replica |

Overview shows what Autobase is: one console that creates, maintains, scales and monitors many databases on the visitor's own servers. The other tabs each show one of its tasks up close.

A tab is a short story: one drawing, one button and one line that says what is happening. Everything is in `src/components/OnDuty/boards/HowItWorks`. A story is plain data (`overview.mjs`, `failover.mjs`, `backups.mjs`, `upgrades.mjs`, `scaling.mjs`) with a test next to it, `Scenario.js` plays it, and `Fleet.js`, `Cluster.js` or `Timeline.js` draws it.

The stories follow the documentation and do not hide the limits: a restore takes the cluster offline and loses later changes, and an upgrade pauses writes for a few seconds. If the documentation of such a feature changes, check its story too.

To add a tab, write a story and its test, export it from `HowItWorks/index.js` and add it to `boards/index.js` and to `sheets` in `content.js`. What AB-1 brings on the tray is in `src/components/AB1/TrayItem.js`.

Run the tests with `node --test "src/**/*.test.mjs"`.
