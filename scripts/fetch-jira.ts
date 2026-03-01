/**
 * fetch-jira.ts
 * Fetches Jira tickets from the current sprint and outputs structured data
 * for Claude agents to consume.
 *
 * Usage:
 *   npx ts-node scripts/fetch-jira.ts [TICKET-ID]
 *   npx ts-node scripts/fetch-jira.ts          ← fetches full active sprint
 *
 * Output: JSON to stdout (can be piped or read by Claude)
 */

import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const {
  JIRA_BASE_URL,
  JIRA_EMAIL,
  JIRA_API_TOKEN,
  JIRA_PROJECT_KEY,
} = process.env;

if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN || !JIRA_PROJECT_KEY) {
  console.error('❌ Missing Jira env vars. Check your .env file.');
  process.exit(1);
}

const jiraClient = axios.create({
  baseURL: `${JIRA_BASE_URL}/rest/api/3`,
  auth: { username: JIRA_EMAIL, password: JIRA_API_TOKEN },
  headers: { 'Content-Type': 'application/json' },
});

interface JiraIssue {
  id: string;
  key: string;
  summary: string;
  description: string;
  status: string;
  priority: string;
  labels: string[];
  assignee: string | null;
  reporter: string;
  storyPoints: number | null;
  acceptanceCriteria: string;
  linkedConfluencePages: string[];
  created: string;
  updated: string;
}

async function extractConfluenceLinks(description: any): Promise<string[]> {
  const links: string[] = [];
  if (!description?.content) return links;

  const traverse = (nodes: any[]) => {
    for (const node of nodes) {
      if (node.type === 'inlineCard' && node.attrs?.url?.includes('confluence')) {
        links.push(node.attrs.url);
      }
      if (node.content) traverse(node.content);
    }
  };

  traverse(description.content);
  return [...new Set(links)];
}

function extractTextFromADF(adf: any): string {
  if (!adf?.content) return '';
  let text = '';

  const traverse = (nodes: any[]) => {
    for (const node of nodes) {
      if (node.type === 'text') text += node.text;
      if (node.type === 'hardBreak' || node.type === 'paragraph') text += '\n';
      if (node.content) traverse(node.content);
    }
  };

  traverse(adf.content);
  return text.trim();
}

async function fetchIssue(ticketId: string): Promise<JiraIssue> {
  const { data } = await jiraClient.get(`/issue/${ticketId}`, {
    params: {
      fields: 'summary,description,status,priority,labels,assignee,reporter,story_points,customfield_10016,customfield_10014',
    },
  });

  const fields = data.fields;
  return {
    id: data.id,
    key: data.key,
    summary: fields.summary,
    description: extractTextFromADF(fields.description),
    status: fields.status?.name,
    priority: fields.priority?.name,
    labels: fields.labels || [],
    assignee: fields.assignee?.displayName || null,
    reporter: fields.reporter?.displayName,
    storyPoints: fields.story_points || fields.customfield_10016 || null,
    acceptanceCriteria: extractTextFromADF(fields.customfield_10014) || '',
    linkedConfluencePages: await extractConfluenceLinks(fields.description),
    created: fields.created,
    updated: fields.updated,
  };
}

async function fetchActiveSprint(): Promise<JiraIssue[]> {
  const jql = `project = ${JIRA_PROJECT_KEY} AND sprint in openSprints() ORDER BY priority ASC`;

  const { data } = await jiraClient.get('/search', {
    params: { jql, maxResults: 50, fields: 'summary,status,priority,labels,assignee' },
  });

  const issues = await Promise.all(
    data.issues.map((issue: any) => fetchIssue(issue.key))
  );

  return issues;
}

async function transitionIssue(ticketId: string, statusName: string): Promise<void> {
  const { data: transitions } = await jiraClient.get(`/issue/${ticketId}/transitions`);
  const transition = transitions.transitions.find(
    (t: any) => t.name.toLowerCase() === statusName.toLowerCase()
  );

  if (!transition) {
    console.error(`❌ Transition "${statusName}" not found for ${ticketId}`);
    return;
  }

  await jiraClient.post(`/issue/${ticketId}/transitions`, {
    transition: { id: transition.id },
  });

  console.log(`✅ Transitioned ${ticketId} → ${statusName}`);
}

async function addComment(ticketId: string, comment: string): Promise<void> {
  await jiraClient.post(`/issue/${ticketId}/comment`, {
    body: {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: comment }],
        },
      ],
    },
  });
}

// Main
(async () => {
  const ticketId = process.argv[2];

  try {
    if (ticketId) {
      const issue = await fetchIssue(ticketId);
      console.log(JSON.stringify(issue, null, 2));
    } else {
      const issues = await fetchActiveSprint();
      console.log(JSON.stringify({ sprint: issues, count: issues.length }, null, 2));
    }
  } catch (error: any) {
    console.error('❌ Jira fetch error:', error.response?.data || error.message);
    process.exit(1);
  }
})();

export { fetchIssue, fetchActiveSprint, transitionIssue, addComment };
