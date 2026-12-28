// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Automated database platform for PostgreSQL',
  tagline: 'Automate deployment, failover, backups, restore, upgrades, scaling, and more with ease',
  favicon: 'img/autobase.svg',

  // Set the production url of your site here
  url: 'https://autobase.tech',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'autobase-tech', // Usually your GitHub org/user name.
  projectName: 'docs', // Usually your repo name.
  trailingSlash: false,
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/autobase-tech/docs/tree/main/',
        },
        blog: false, // disable the blog plugin (TODO)
        /*
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/autobase-tech/docs/tree/main/',
          // Useful options to enforce blogging best practices
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        */
        sitemap: {
          ignorePatterns: ['/search'],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/autobase-social-card.png',
      announcementBar: {
        id: 'black-friday-2026',
        content:
          '<strong class="announcement-label">Black Friday</strong> <a href="/black-friday">50% off your first year of Standard</a>',
        isCloseable: true,
      },
      // To announce a release, replace the active announcementBar with this example.
      // Use a new id for each release so users who dismissed an earlier announcement see the new one.
      // announcementBar: {
      //   id: 'release-2-12-0',
      //   content:
      //     '<strong class="announcement-label">New Release</strong> <a href="https://github.com/autobase-tech/autobase/releases/tag/2.12.0">Autobase 2.12.0 is out</a>',
      //   isCloseable: true,
      // },
      navbar: {
        hideOnScroll: true,
        title: 'Autobase Docs',
        logo: {
          alt: 'autobase',
          src: 'img/autobase.svg',
        },
        items: [
          {
            href: '/docs/support',
            label: 'Support',
            position: 'right',
          },
        ],
      },
      docs: {
        sidebar: {
          hideable: true, // Enable the hideable sidebar feature
          autoCollapseCategories: true, // Optional: set to false if you don't want categories to auto-collapse
        },
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
      algolia: {
        appId: 'WOUWH5V3FC',
        apiKey: 'ab353f5cc2b0bce47c98aaded805d8cd',
        indexName: 'postgresql-cluster',
        contextualSearch: true,
      },
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
    }),
};

export default config;
