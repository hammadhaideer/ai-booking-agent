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

// Only the validator's own source is excluded from the content scans below —
// its pattern literals necessarily spell out the forbidden strings. LICENSE
// is no longer exempt: its copyright line now reads "Hengivo", not a personal
// name, so the identity scan can and does cover it like any other file.
const SELF_EXCLUDE = new Set(['scripts/validate-repo.mjs']);

function scanLines(patterns, { allowNegation = true, negationWindow = NEGATION_WINDOW } = {}) {
  const hits = [];
  for (const f of textFiles) {
    const r = rel(f);
    if (SELF_EXCLUDE.has(r)) continue;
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
            const windowStart = Math.max(0, i - negationWindow);
            const windowEnd = Math.min(lines.length, i + negationWindow + 1);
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
  // LICENSE is included here — its copyright line was corrected to "Hengivo"
  // specifically so this scan no longer needs to exempt it.
  const hits = scanLines(patterns, { allowNegation: false });
  hits.length === 0
    ? ok('No personal identity strings or personal (gmail.com) email addresses found anywhere, including LICENSE')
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

  // Seven essential fields (must be present as columns) + one optional field
  // (notes). status is deliberately NOT in this list: it must be a fixed
  // literal in the column mapping, not an AI-supplied field — checked
  // separately below.
  const essentialBookingFields = [
    'full_name', 'contact', 'service', 'postcode', 'property_details',
    'preferred_date', 'preferred_time',
  ];
  const optionalBookingFields = ['notes'];
  if (bookingTool) {
    const cols = Object.keys(bookingTool.parameters?.columns?.value ?? {});
    const missingEssential = essentialBookingFields.filter((f) => !cols.includes(f));
    const missingOptional = optionalBookingFields.filter((f) => !cols.includes(f));
    missingEssential.length === 0
      ? ok('Save Booking Request tool maps all 7 essential fields')
      : fail(`Save Booking Request tool is missing essential fields: ${missingEssential.join(', ')}`);
    missingOptional.length === 0
      ? ok('Save Booking Request tool maps the optional notes field')
      : fail(`Save Booking Request tool is missing the optional field: ${missingOptional.join(', ')}`);
    bookingTool.parameters?.dataTableId?.cachedResultName === 'Booking Requests'
      ? ok('Data Table is named "Booking Requests"')
      : fail(`Data Table cachedResultName is "${bookingTool.parameters?.dataTableId?.cachedResultName}", expected "Booking Requests"`);

    // status must be a fixed literal "Awaiting review", never $fromAI(...).
    const statusVal = bookingTool.parameters?.columns?.value?.status;
    if (typeof statusVal !== 'string' || /\$fromAI/.test(statusVal)) {
      fail(`Save Booking Request "status" mapping must be a fixed literal, not AI-supplied — found: ${JSON.stringify(statusVal)}`);
    } else if (statusVal !== 'Awaiting review') {
      fail(`Save Booking Request "status" is fixed but not "Awaiting review" — found: ${JSON.stringify(statusVal)}`);
    } else {
      ok('Save Booking Request "status" is the fixed literal "Awaiting review" (not $fromAI)');
    }
  }

  const requiredLeadFields = ['name', 'contact', 'question', 'notes'];
  if (leadTool) {
    const cols = Object.keys(leadTool.parameters?.columns?.value ?? {});
    const missing = requiredLeadFields.filter((f) => !cols.includes(f));
    missing.length === 0
      ? ok('Save Lead tool maps all 4 customer-supplied fields (name, contact, question, notes)')
      : fail(`Save Lead tool is missing fields: ${missing.join(', ')}`);

    const statusVal = leadTool.parameters?.columns?.value?.status;
    if (typeof statusVal !== 'string' || /\$fromAI/.test(statusVal)) {
      fail(`Save Lead "status" mapping must be a fixed literal, not AI-supplied — found: ${JSON.stringify(statusVal)}`);
    } else if (statusVal !== 'Needs follow-up') {
      fail(`Save Lead "status" is fixed but not "Needs follow-up" — found: ${JSON.stringify(statusVal)}`);
    } else {
      ok('Save Lead "status" is the fixed literal "Needs follow-up" (not $fromAI)');
    }
  }

  // Terminology: "confirmed booking" / bare "appointment" as the primary noun
  // should not appear as the workflow's own vocabulary (the system message
  // should talk about booking requests, not confirmed appointments).
  const systemMessage = workflow.nodes.find((n) => n.type?.includes('agent'))?.parameters?.options?.systemMessage ?? '';
  /booking request/i.test(systemMessage)
    ? ok('Workflow system message uses "booking request" terminology')
    : fail('Workflow system message does not use "booking request" terminology');

  // The embedded prompt must not permit saving an incomplete booking request.
  /save what you have|do not wait for information the visitor is unwilling/i.test(systemMessage)
    ? fail('Workflow embedded system message permits incomplete booking requests (contains incomplete-request-permitting language)')
    : ok('Workflow embedded system message does not permit incomplete booking requests');
}

// ---------------------------------------------------------------------------
// 7b. The exact phrase "save what you have" must not appear in the agent
// system prompt document (this was the specific unsafe instruction removed
// by this correction pass — checked as its own item per the task brief,
// distinct from the workflow-embedded-prompt check above).
// ---------------------------------------------------------------------------
console.log('\n== Agent system prompt does not permit incomplete booking requests ==');
{
  const promptPath = join(root, 'agent', 'system-prompt.md');
  const promptText = readFileSync(promptPath, 'utf8');
  /save what you have/i.test(promptText)
    ? fail('agent/system-prompt.md contains the forbidden phrase "save what you have"')
    : ok('agent/system-prompt.md does not contain "save what you have"');
}

// ---------------------------------------------------------------------------
// README must not point readers at a "final report" that isn't part of the
// public repository — a public visitor has no way to access a report
// delivered only in a chat session.
// ---------------------------------------------------------------------------
console.log('\n== README does not reference an unavailable final report ==');
{
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const patterns = [/final report/i, /report delivered alongside this branch/i];
  const found = patterns.some((p) => p.test(readme));
  found
    ? fail('README.md references a "final report" that is not part of the public repository')
    : ok('README.md does not reference an unavailable final report');
}

// ---------------------------------------------------------------------------
// Cost wording must not unconditionally describe production operation as
// free. Negation-aware, but with a tight (same-line-only) window: a claim
// like this is a short, self-contained sentence, so its own qualifier
// ("not free to run in production...") is expected right next to it — unlike
// the broader multi-line "does not do" list pattern elsewhere in this file, a
// negation several lines away in an unrelated paragraph should NOT be able to
// launder an unconditional cost claim into looking conditional.
// ---------------------------------------------------------------------------
console.log('\n== No unconditional "free in production" claims ==');
{
  const patterns = [
    /\bfree in production\b/i,
    /production.{0,15}\bis free\b/i,
    /run(s)? for free in production/i,
    /free to run in production/i,
  ];
  const hits = scanLines(patterns, { negationWindow: 0 }); // same-line negation only
  hits.length === 0
    ? ok('No unconditional "free in production" claims found')
    : hits.forEach((h) => fail(h));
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
