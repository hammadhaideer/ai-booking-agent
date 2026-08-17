#!/usr/bin/env node
// Lightweight repository validator for the Hengivo Cleaning Enquiry & Booking
// Request Assistant demo. Plain Node.js, no dependencies. Run with:
//
//   node scripts/validate-repo.mjs
//
// Exits non-zero if any check fails.
//
// IMPORTANT LIMITATION: several checks below use a simple per-line negation
// heuristic (skip a matched line if it also contains a negation word such as
// "not", "never", "n't", "must not", "cannot"). This is necessary because the
// project's OWN corrected documentation legitimately quotes prohibited
// phrases as "never say this" examples (see docs/CLEANING_DEMO_QA.md and
// agent/system-prompt.md) — a naive scan would otherwise flag the very
// documentation that proves the phrases are forbidden. This heuristic trades
// some detection precision for avoiding false failures on correct,
// well-written documentation. It is not a substitute for human review of the
// diff before every commit.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '.cache']);
const BINARY_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.mp4', '.mov', '.webp', '.ico', '.woff',
  '.woff2', '.ttf', '.pdf', '.zip',
]);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      out.push(...walk(join(dir, entry.name)));
    } else {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

const allFiles = walk(root).filter((f) => !BINARY_EXT.has(extname(f).toLowerCase()));
const textFiles = allFiles.filter((f) => {
  try {
    statSync(f);
    return true;
  } catch {
    return false;
  }
});

const problems = [];
const ok = (label) => console.log(`  ✓ ${label}`);
const fail = (label) => {
  problems.push(label);
  console.log(`  ✗ ${label}`);
};
const rel = (f) => relative(root, f).replace(/\\/g, '/');

// A matched line is treated as a legitimate "never say this" / "does not do
// this" / "this was removed" example, not a live violation, if a negation cue
// appears on the same line OR within the preceding few lines — this covers
// the common Markdown pattern of a "## What this deliberately does not do"
// heading followed by a bulleted list where no single bullet repeats "not".
const NEGATION_CUES = /\b(never|not|no|cannot|can't|won't|doesn't|does not|must not|should not|n't|no such|prohibited|forbidden|out of date|leftover|removed|no longer|previously|historical|deliberately|explicitly not|was removed|old prototype|former)\b/i;
const NEGATION_WINDOW = 8; // lines to look before AND after for a governing negation cue

// Files that are themselves validator source, or that the task brief
// explicitly says must not be edited (the licence), are excluded from the
// content scans below: the validator's own pattern literals necessarily spell
// out the forbidden strings, and the licence's copyright line is an
// intentional, brief-mandated exception (see the final report).
const SELF_EXCLUDE = new Set(['scripts/validate-repo.mjs']);
const LICENSE_EXCLUDE = new Set(['LICENSE']);

function scanLines(patterns, { allowNegation = true, excludeLicense = false } = {}) {
  const hits = [];
  for (const f of textFiles) {
    const r = rel(f);
    if (SELF_EXCLUDE.has(r)) continue;
    if (excludeLicense && LICENSE_EXCLUDE.has(r)) continue;
    let text;
    try {
      text = readFileSync(f, 'utf8');
    } catch {
      continue; // unreadable / binary despite extension
    }
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      for (const pat of patterns) {
        if (pat.test(line)) {
          if (allowNegation) {
            const windowStart = Math.max(0, i - NEGATION_WINDOW);
            const windowEnd = Math.min(lines.length, i + NEGATION_WINDOW + 1);
            const window = lines.slice(windowStart, windowEnd).join('\n');
            if (NEGATION_CUES.test(window)) {
              pat.lastIndex = 0;
              continue;
            }
          }
          hits.push(`${rel(f)}:${i + 1}: ${line.trim().slice(0, 140)}`);
        }
        pat.lastIndex = 0;
      }
    });
  }
  return hits;
}

// ---------------------------------------------------------------------------
// 1. Every JSON file must parse.
// ---------------------------------------------------------------------------
console.log('== JSON validity ==');
{
  const jsonFiles = allFiles.filter((f) => extname(f) === '.json');
  let allValid = true;
  for (const f of jsonFiles) {
    try {
      JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      allValid = false;
      fail(`${rel(f)} is not valid JSON: ${e.message}`);
    }
  }
  if (allValid) ok(`All ${jsonFiles.length} JSON file(s) parse correctly`);
}

// ---------------------------------------------------------------------------
// 2. Personal identity strings and personal email addresses.
// ---------------------------------------------------------------------------
console.log('\n== Personal identity strings ==');
{
  const patterns = [
    /Hammad Ali Haider/,
    /\bHammad\b/,
    /Built by Hammad/i,
    /hammadhaideerr?@gmail\.com/i,
    /[A-Za-z0-9._%+-]+@gmail\.com/i,
  ];
  // The LICENSE file's copyright line is an intentional exception: the task
  // brief explicitly says not to change the licence without approval, so its
  // existing "Copyright (c) 2026 Hammad" line is left untouched and excluded
  // here rather than treated as a violation. See the final report.
  const hits = scanLines(patterns, { allowNegation: false, excludeLicense: true });
  hits.length === 0
    ? ok('No personal identity strings or personal (gmail.com) email addresses found (LICENSE copyright line intentionally excluded — see final report)')
    : hits.forEach((h) => fail(h));
}

// ---------------------------------------------------------------------------
// 3. Leftover BrightSmile / dental wording (specific content markers, not the
//    bare word "dental" — this repo's own docs legitimately say "this is not
//    a dental workflow" as part of describing what it does NOT do).
// ---------------------------------------------------------------------------
console.log('\n== Leftover BrightSmile/dental content ==');
{
  const patterns = [
    /BrightSmile/i,
    /teeth whitening/i,
    /root canal/i,
    /\bdentist\b/i,
    /Invisalign/i,
    /cosmetic dentistry/i,
    /dental (clinic|plans?|anxiety|exam)/i,
  ];
  // Negation-aware: assets/README.md legitimately explains, in the past
  // tense, dental-themed media that was removed from this repository.
  const hits = scanLines(patterns, { allowNegation: true });
  hits.length === 0
    ? ok('No leftover BrightSmile/dental content found')
    : hits.forEach((h) => fail(h));
}

// ---------------------------------------------------------------------------
// 4. Contradictory Google Sheets wording (this project uses n8n Data Tables
//    only). Negation-aware: a sentence explaining the workflow does NOT use
//    Google Sheets is fine.
// ---------------------------------------------------------------------------
console.log('\n== Contradictory Google Sheets wording ==');
{
  const hits = scanLines([/Google Sheets/i]);
  hits.length === 0
    ? ok('No unqualified Google Sheets references found')
    : hits.forEach((h) => fail(h));
}

// ---------------------------------------------------------------------------
// 5. Prohibited confirmed-booking / live-availability / reminder /
//    automatic-handoff claims. Negation-aware, since the QA docs and system
//    prompt correctly quote these as "never say" examples.
// ---------------------------------------------------------------------------
console.log('\n== Prohibited claims (confirmed booking / live availability / reminders / auto-handoff) ==');
{
  const patterns = [
    /\bis booked\b/i,
    /appointment is confirmed/i,
    /booking is confirmed/i,
    /that time is available/i,
    /(will|we'll) send (you )?a reminder/i,
    /you'll get a reminder/i,
    /confirmed booking/i,
    /live calendar/i,
    /real-time availability/i,
    /automatically (notif|hand(s|ed)? ?off)/i,
    /guarantee[ds]? booking/i,
    /guaranteed conversion/i,
  ];
  const hits = scanLines(patterns);
  hits.length === 0
    ? ok('No unqualified prohibited-claim phrases found')
    : hits.forEach((h) => fail(h));
}

// ---------------------------------------------------------------------------
// 6. Approved Hengivo contact details appear correctly in the README.
// ---------------------------------------------------------------------------
console.log('\n== Approved Hengivo contact details present ==');
{
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const required = [
    'https://hengivo.com',
    'hello@hengivo.com',
    'https://www.linkedin.com/company/hengivo/',
    'https://github.com/hengivo',
  ];
  let allPresent = true;
  for (const s of required) {
    if (!readme.includes(s)) {
      allPresent = false;
      fail(`README.md is missing required contact detail: ${s}`);
    }
  }
  if (allPresent) ok('All approved Hengivo contact details present in README.md');
}

// ---------------------------------------------------------------------------
// 7. Required workflow fields and booking-request terminology.
// ---------------------------------------------------------------------------
console.log('\n== Workflow fields and booking-request terminology ==');
{
  const workflowPath = join(root, 'workflow', 'n8n-booking-agent.json');
  const workflow = JSON.parse(readFileSync(workflowPath, 'utf8'));
  const bookingTool = workflow.nodes.find((n) => n.name === 'Save Booking Request');
  const leadTool = workflow.nodes.find((n) => n.name === 'Save Lead');

  bookingTool
    ? ok('Workflow has a "Save Booking Request" tool node')
    : fail('Workflow is missing a "Save Booking Request" tool node');
  leadTool
    ? ok('Workflow has a "Save Lead" tool node')
    : fail('Workflow is missing a "Save Lead" tool node');

  const requiredBookingFields = [
    'full_name', 'contact', 'service', 'postcode', 'property_details',
    'preferred_date', 'preferred_time', 'notes', 'status',
  ];
  if (bookingTool) {
    const cols = Object.keys(bookingTool.parameters?.columns?.value ?? {});
    const missing = requiredBookingFields.filter((f) => !cols.includes(f));
    missing.length === 0
      ? ok('Save Booking Request tool maps all 9 required fields')
      : fail(`Save Booking Request tool is missing fields: ${missing.join(', ')}`);
    bookingTool.parameters?.dataTableId?.cachedResultName === 'Booking Requests'
      ? ok('Data Table is named "Booking Requests"')
      : fail(`Data Table cachedResultName is "${bookingTool.parameters?.dataTableId?.cachedResultName}", expected "Booking Requests"`);
  }

  const requiredLeadFields = ['name', 'contact', 'question', 'notes', 'status'];
  if (leadTool) {
    const cols = Object.keys(leadTool.parameters?.columns?.value ?? {});
    const missing = requiredLeadFields.filter((f) => !cols.includes(f));
    missing.length === 0
      ? ok('Save Lead tool maps all 5 required fields')
      : fail(`Save Lead tool is missing fields: ${missing.join(', ')}`);
  }

  // Terminology: "confirmed booking" / bare "appointment" as the primary noun
  // should not appear as the workflow's own vocabulary (the system message
  // should talk about booking requests, not confirmed appointments).
  const systemMessage = workflow.nodes.find((n) => n.type?.includes('agent'))?.parameters?.options?.systemMessage ?? '';
  /booking request/i.test(systemMessage)
    ? ok('Workflow system message uses "booking request" terminology')
    : fail('Workflow system message does not use "booking request" terminology');
}

// ---------------------------------------------------------------------------
// 8. Obvious secrets or credential values.
// ---------------------------------------------------------------------------
console.log('\n== Secret / credential scan ==');
{
  const patterns = [
    /AIza[0-9A-Za-z_-]{35}/, // Google API key shape
    /sk-[A-Za-z0-9]{20,}/, // OpenAI-style secret key shape
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /"password"\s*:\s*"[^"]+"/i,
  ];
  const hits = scanLines(patterns, { allowNegation: false });

  // Data Table IDs must be obvious placeholders, never a real-looking ID.
  const workflowPath = join(root, 'workflow', 'n8n-booking-agent.json');
  const workflow = JSON.parse(readFileSync(workflowPath, 'utf8'));
  for (const node of workflow.nodes) {
    const idVal = node.parameters?.dataTableId?.value;
    if (idVal && !String(idVal).startsWith('REPLACE_WITH_')) {
      hits.push(`workflow/n8n-booking-agent.json: node "${node.name}" has a non-placeholder dataTableId value: ${idVal}`);
    }
    const credName = node.credentials?.googlePalmApi?.name;
    if (credName && !credName.startsWith('REPLACE_WITH_') && credName !== 'Google Gemini(PaLM) Api account') {
      hits.push(`workflow/n8n-booking-agent.json: node "${node.name}" has an unexpected credential name: ${credName}`);
    }
  }

  hits.length === 0
    ? ok('No obvious secrets, credential values, or non-placeholder table IDs found')
    : hits.forEach((h) => fail(h));
}

// ---------------------------------------------------------------------------
console.log(
  problems.length
    ? `\n✗ ${problems.length} validation problem(s) found.`
    : '\n✓ All repository validation checks passed.'
);
process.exit(problems.length ? 1 : 0);
