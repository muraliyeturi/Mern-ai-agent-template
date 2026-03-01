/**
 * fetch-confluence.ts
 * Fetches Confluence pages for specs, architecture docs, and design docs.
 *
 * Usage:
 *   npx ts-node scripts/fetch-confluence.ts <page-id>      ← fetch specific page
 *   npx ts-node scripts/fetch-confluence.ts --space        ← list space pages
 *   npx ts-node scripts/fetch-confluence.ts --search "API Design"
 */

import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const {
  CONFLUENCE_BASE_URL,
  CONFLUENCE_EMAIL,
  CONFLUENCE_API_TOKEN,
  CONFLUENCE_SPACE_KEY,
} = process.env;

if (!CONFLUENCE_BASE_URL || !CONFLUENCE_EMAIL || !CONFLUENCE_API_TOKEN) {
  console.error('❌ Missing Confluence env vars. Check your .env file.');
  process.exit(1);
}

const confluenceClient = axios.create({
  baseURL: `${CONFLUENCE_BASE_URL}/rest/api`,
  auth: { username: CONFLUENCE_EMAIL!, password: CONFLUENCE_API_TOKEN! },
  headers: { 'Content-Type': 'application/json' },
});

interface ConfluencePage {
  id: string;
  title: string;
  spaceKey: string;
  url: string;
  body: string;
  lastUpdated: string;
  author: string;
  labels: string[];
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<li>/gi, '  • ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function fetchPage(pageId: string): Promise<ConfluencePage> {
  const { data } = await confluenceClient.get(`/content/${pageId}`, {
    params: {
      expand: 'body.storage,version,space,metadata.labels',
    },
  });

  return {
    id: data.id,
    title: data.title,
    spaceKey: data.space?.key,
    url: `${CONFLUENCE_BASE_URL}/pages/${data.id}`,
    body: htmlToPlainText(data.body?.storage?.value || ''),
    lastUpdated: data.version?.when,
    author: data.version?.by?.displayName,
    labels: data.metadata?.labels?.results?.map((l: any) => l.name) || [],
  };
}

async function searchPages(query: string): Promise<ConfluencePage[]> {
  const cql = CONFLUENCE_SPACE_KEY
    ? `space = "${CONFLUENCE_SPACE_KEY}" AND text ~ "${query}" ORDER BY lastmodified DESC`
    : `text ~ "${query}" ORDER BY lastmodified DESC`;

  const { data } = await confluenceClient.get('/content/search', {
    params: { cql, limit: 10, expand: 'body.storage,version,space' },
  });

  return Promise.all(data.results.map((page: any) => fetchPage(page.id)));
}

async function listSpacePages(): Promise<{ id: string; title: string; url: string }[]> {
  const { data } = await confluenceClient.get('/content', {
    params: {
      spaceKey: CONFLUENCE_SPACE_KEY,
      type: 'page',
      limit: 50,
      expand: 'version',
    },
  });

  return data.results.map((page: any) => ({
    id: page.id,
    title: page.title,
    url: `${CONFLUENCE_BASE_URL}/pages/${page.id}`,
  }));
}

async function fetchPageByUrl(pageUrl: string): Promise<ConfluencePage | null> {
  try {
    // Extract page ID from URL patterns like /pages/12345 or /display/SPACE/Title
    const idMatch = pageUrl.match(/\/pages\/(\d+)/);
    if (idMatch) return fetchPage(idMatch[1]);

    // Try searching by URL
    const titleMatch = pageUrl.match(/\/display\/\w+\/(.+)$/);
    if (titleMatch) {
      const title = decodeURIComponent(titleMatch[1].replace(/\+/g, ' '));
      const pages = await searchPages(title);
      return pages[0] || null;
    }

    return null;
  } catch {
    return null;
  }
}

// Main
(async () => {
  const arg = process.argv[2];
  const value = process.argv[3];

  try {
    if (!arg) {
      console.error('Usage: npx ts-node fetch-confluence.ts <page-id|--space|--search "query">');
      process.exit(1);
    }

    if (arg === '--space') {
      const pages = await listSpacePages();
      console.log(JSON.stringify({ pages, count: pages.length }, null, 2));
    } else if (arg === '--search') {
      if (!value) { console.error('Provide a search query'); process.exit(1); }
      const pages = await searchPages(value);
      console.log(JSON.stringify({ results: pages, count: pages.length }, null, 2));
    } else if (arg.startsWith('http')) {
      const page = await fetchPageByUrl(arg);
      console.log(JSON.stringify(page, null, 2));
    } else {
      const page = await fetchPage(arg);
      console.log(JSON.stringify(page, null, 2));
    }
  } catch (error: any) {
    console.error('❌ Confluence fetch error:', error.response?.data || error.message);
    process.exit(1);
  }
})();

export { fetchPage, searchPages, listSpacePages, fetchPageByUrl };
