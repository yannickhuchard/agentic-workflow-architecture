// Every page of the site, in the order of the sitemap. A page is { path, page(c, path) } or { paths(data), page }.
import { homePage } from './home.mjs';
import { howPage } from './how.mjs';
import { examplesIndex, examplePage, EXAMPLE_IDS } from './examples.mjs';
import { usePage } from './use.mjs';
import { specPage, specRead, conformancePage, schemasPage, docPage } from './spec.mjs';
import { compliancePage, guidePage } from './compliance.mjs';
import { communityPage, governancePage, roadmapPage, proposalsPage, proposalPage } from './community.mjs';
import { whyPage, privacyPage, blogIndex, blogPost, blogPosts, notFound } from './misc.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const PAGES = [
  { path: '/', page: homePage },
  { path: '/why', page: whyPage },
  { path: '/how-it-works', page: howPage },
  { path: '/examples', page: examplesIndex },
  { paths: (D) => EXAMPLE_IDS.map((id) => `/examples/${D.examples[id].slug}`), page: (c, p) => examplePage(c, EXAMPLE_IDS.find((id) => p.endsWith(c.data.examples[id].slug))) },
  { path: '/use', page: usePage },
  { path: '/spec', page: specPage },
  { path: '/spec/read', page: specRead },
  { path: '/spec/conformance', page: conformancePage },
  { path: '/spec/schemas', page: schemasPage },
  { path: '/spec/interchange', page: (c) => docPage(c, { file: 'docs/interchange.md', section: 'spec', crumbs: [[c.t('nav.spec'), c.url('/spec')]] }) },
  { path: '/compliance', page: compliancePage },
  { path: '/compliance/guide', page: guidePage },
  { path: '/community', page: communityPage },
  { path: '/community/governance', page: governancePage },
  { path: '/community/roadmap', page: roadmapPage },
  { path: '/community/proposals', page: proposalsPage },
  { paths: (D) => D.proposals.map((p) => `/community/proposals/${p.n}`), page: proposalPage },
  { path: '/blog', page: blogIndex },
  { paths: () => blogPosts(REPO).map((p) => `/blog/${p.slug}`), page: blogPost },
  { path: '/privacy', page: privacyPage },
  { path: '/404', page: notFound },
];
