// The Trucksoft system map. Facts come from the CV (cv_content.py, Trucksoft role).
// Coordinates are in the map's 1200 x 700 drawing space.

export type Node = {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  kind?: 'core' | 'edge' | 'source';
  detail: string;
  stack?: string;
};

export const nodes: Node[] = [
  { id: 'road', label: 'On the road', sub: 'Drivers', x: 125, y: 150, kind: 'source',
    detail: 'Tanker drivers out on trips. Before the driver app, every update to the office was a phone call.' },
  { id: 'driver', label: 'Driver app', sub: 'Trip updates', x: 360, y: 150,
    detail: 'A web app drivers install on their phones. They record trip stages, inspections, fuel, loading and delivery from the road.',
    stack: 'Progressive web app' },
  { id: 'sheets', label: 'Google Sheets', sub: 'Old records', x: 125, y: 470, kind: 'source',
    detail: 'Years of operations data lived in spreadsheets. It now flows into the database on its own.' },
  { id: 'sync', label: 'Sheet sync', sub: 'Automatic import', x: 360, y: 470,
    detail: 'Automated Google Sheets to database sync, so teams that still use sheets never retype anything.',
    stack: 'Google Sheets API, PostgreSQL' },
  { id: 'erp', label: 'Logistics ERP', sub: 'The whole operation', x: 620, y: 310, kind: 'core',
    detail: 'Trips, fleet, fuel, drivers, safety, tyres, maintenance, HR and finance in one system, with secure login and access by department.',
    stack: 'React, TypeScript, FastAPI, PostgreSQL' },
  { id: 'agent', label: 'AgentDesk', sub: 'AI assistant', x: 880, y: 150,
    detail: 'The AI assistant inside the ERP. Staff ask operations questions and run tasks in plain language.',
    stack: 'LLM agents' },
  { id: 'mcp', label: 'Tool server', sub: 'Safe data access', x: 1075, y: 150,
    detail: 'An MCP tool server that gives AI agents controlled access to company data, and nothing more.',
    stack: 'Model Context Protocol' },
  { id: 'axle', label: 'AxleTIQ', sub: 'Fleet maintenance', x: 880, y: 470,
    detail: 'Fleet maintenance tracking, so every truck’s service history and next job sit in one place.',
    stack: 'Next.js, Prisma' },
  { id: 'pay', label: 'PayFlow', sub: 'Payments', x: 1075, y: 470,
    detail: 'Automated operational payments, driven by the same trip and fleet data.' },
  { id: 'teams', label: 'Team apps', sub: 'People and projects', x: 620, y: 600,
    detail: 'Staff Portal, ProjectHub for project and task tracking, and Recruitment and Forms apps with row-level security and encryption.',
    stack: 'Supabase' },
  { id: 'lead', label: 'Leadership', sub: 'Live view', x: 1075, y: 310, kind: 'edge',
    detail: 'One connected system that leadership can see in real time, instead of chasing paper, calls and scattered spreadsheets.' },
];

// Routes drawn like a transit map. Each has the nodes it joins and an SVG path.
export type Route = { id: string; from: string; to: string; d: string };

export const routes: Route[] = [
  { id: 'r-road', from: 'road', to: 'driver', d: 'M125 150 H360' },
  { id: 'r-driver', from: 'driver', to: 'erp', d: 'M360 150 H470 L620 300' },
  { id: 'r-sheets', from: 'sheets', to: 'sync', d: 'M125 470 H360' },
  { id: 'r-sync', from: 'sync', to: 'erp', d: 'M360 470 H470 L620 320' },
  { id: 'r-agent', from: 'erp', to: 'agent', d: 'M620 300 L770 150 H880' },
  { id: 'r-mcp', from: 'agent', to: 'mcp', d: 'M880 150 H1075' },
  { id: 'r-axle', from: 'erp', to: 'axle', d: 'M620 320 L770 470 H880' },
  { id: 'r-pay', from: 'axle', to: 'pay', d: 'M880 470 H1075' },
  { id: 'r-teams', from: 'erp', to: 'teams', d: 'M620 320 V600' },
  { id: 'r-lead', from: 'erp', to: 'lead', d: 'M620 310 H1075' },
];

// The scroll story: follow one trip through the system.
export const steps = [
  { title: 'A driver logs the trip from the road.',
    text: 'Trip stages, inspections, fuel, loading and delivery go in from a phone. The office stops waiting for calls.',
    nodes: ['road', 'driver', 'erp'], routes: ['r-road', 'r-driver'] },
  { title: 'Old spreadsheets feed in on their own.',
    text: 'Teams that still work in Google Sheets keep going. Their rows land in the database without anyone retyping them.',
    nodes: ['sheets', 'sync', 'erp'], routes: ['r-sheets', 'r-sync'] },
  { title: 'The ERP holds the whole operation.',
    text: 'Trips, fleet, fuel, drivers, safety, tyres, maintenance, HR and finance, in one place. Each department sees what it needs.',
    nodes: ['erp'], routes: [] },
  { title: 'Staff just ask.',
    text: 'AgentDesk answers operations questions and runs tasks in plain language. A tool server keeps the AI inside the data it is allowed to touch.',
    nodes: ['erp', 'agent', 'mcp'], routes: ['r-agent', 'r-mcp'] },
  { title: 'Maintenance, payments and teams run on the same data.',
    text: 'AxleTIQ tracks the fleet’s health, PayFlow handles operational payments, and the team apps cover staff, projects and hiring.',
    nodes: ['erp', 'axle', 'pay', 'teams'], routes: ['r-axle', 'r-pay', 'r-teams'] },
  { title: 'Leadership sees it live.',
    text: 'Paper, phone calls and scattered sheets became one connected system. It all runs in production on Docker, Caddy and GitHub Actions, and I support it.',
    nodes: ['erp', 'lead'], routes: ['r-lead'] },
];
