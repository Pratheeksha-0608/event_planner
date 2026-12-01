/**
 * One-time migration: old JSON file  ->  MongoDB.
 *
 *   npm run import:legacy -- ../old-project/data/events.json --dry-run   (preview only)
 *   npm run import:legacy -- ../old-project/data/events.json             (really import)
 *
 * Accepts either a plain array or an object like { "events": [...] }.
 * Records already in MongoDB (same title + date + start time) are skipped,
 * so running it twice is safe. The JSON file is NOT deleted: check the data in
 * MongoDB Compass first, then delete the file yourself.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectMongo = require('../src/db/connectMongo');
const Occasion = require('../src/models/Occasion.model');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const fileArg = args.find((a) => !a.startsWith('--'));
const ownerArgIndex = args.findIndex((arg) => arg === '--user-id');
const ownerId = ownerArgIndex >= 0 ? args[ownerArgIndex + 1] : null;

const titleCase = (v, allowed, fallback) =>
  allowed.find((x) => x.toLowerCase() === String(v ?? '').trim().toLowerCase()) || fallback;

const pad = (n) => String(n).padStart(2, '0');

// "9:30 AM", "09:30", "930" -> "09:30"
function normaliseTime(value) {
  if (!value) return null;
  const m = String(value).trim().match(/^(\d{1,2}):?(\d{2})?\s*(am|pm)?$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] || 0);
  const suffix = (m[3] || '').toLowerCase();
  if (suffix === 'pm' && h < 12) h += 12;
  if (suffix === 'am' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return `${pad(h)}:${pad(min)}`;
}

function addOneHour(time) {
  const [h, m] = time.split(':').map(Number);
  return h >= 23 ? '23:59' : `${pad(h + 1)}:${pad(m)}`;
}

function toOccasion(raw) {
  const startTime = normaliseTime(raw.startTime ?? raw.start_time ?? raw.start ?? raw.time) || '09:00';
  let endTime = normaliseTime(raw.endTime ?? raw.end_time ?? raw.end) || addOneHour(startTime);
  if (endTime <= startTime) endTime = addOneHour(startTime);

  const completed = raw.completed === true || String(raw.status ?? '').toLowerCase() === 'completed';
  return {
    title: String(raw.title ?? raw.name ?? '').trim(),
    description: String(raw.description ?? raw.details ?? '').trim(),
    date: new Date(raw.date ?? raw.eventDate),
    startTime,
    endTime,
    priority: titleCase(raw.priority, ['High', 'Medium', 'Low'], 'Medium'),
    status: completed ? 'Completed' : 'Pending',
    category: String(raw.category ?? raw.type ?? 'General').trim() || 'General',
    location: String(raw.location ?? raw.venue ?? '').trim(),
  };
}

async function main() {
  if (!fileArg) {
    console.error('Usage: npm run import:legacy -- <path-to-json> --user-id <existing-user-id> [--dry-run]');
    process.exit(1);
  }
  if (!ownerId || !mongoose.isValidObjectId(ownerId)) {
    console.error('A valid --user-id is required. Legacy records must be assigned to a real existing user explicitly.');
    process.exit(1);
  }
  const parsed = JSON.parse(fs.readFileSync(path.resolve(fileArg), 'utf8'));
  const rows = Array.isArray(parsed) ? parsed : parsed.events || parsed.data || [];
  console.log(`Found ${rows.length} record(s) in ${fileArg}`);

  if (!dryRun) await connectMongo(process.env.MONGO_URI);

  let imported = 0;
  let skipped = 0;
  const problems = [];

  for (const [index, raw] of rows.entries()) {
    const doc = toOccasion(raw);
    const candidate = new Occasion({ ...doc, user: ownerId });
    const invalid = candidate.validateSync();
    if (invalid) {
      problems.push(`#${index + 1} "${doc.title}": ${Object.values(invalid.errors).map((e) => e.message).join('; ')}`);
      continue;
    }
    if (dryRun) { imported += 1; continue; }

    const exists = await Occasion.exists({ title: doc.title, date: doc.date, startTime: doc.startTime });
    if (exists) { skipped += 1; continue; }
    await candidate.save();
    imported += 1;
  }

  console.log(`${dryRun ? 'Would import' : 'Imported'}: ${imported}`);
  if (!dryRun) console.log(`Skipped (already in MongoDB): ${skipped}`);
  if (problems.length) {
    console.log(`Invalid records (${problems.length}):`);
    problems.forEach((p) => console.log('  - ' + p));
  }
  if (!dryRun && imported > 0) {
    console.log('\nNext: open MongoDB Compass, confirm the records, then delete the old JSON file.');
  }
}

main()
  .catch((err) => { console.error('Import failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
