# "Always on duty" homepage

The homepage of autobase.tech. The code is in `src/components/OnDuty`, the character in `src/components/AB1`. /on-duty, the address of the prototype, redirects to the homepage.

/platform, /pricing and /black-friday share the look of the homepage: header, menu, footer, titles and buttons are in `src/components/Site`, and their colors and fonts are in the "Site pages" block of `src/css/custom.css`. /platform describes the product and does not repeat the homepage.

## Planned

- [ ] **How it works: show more features.** The drawer only covers failover today. Add examples of other features, such as backups, upgrades, scaling and monitoring, possibly as separate tabs. Upgrades and scaling are automated: for now the user starts them, and Autobase does the work.
