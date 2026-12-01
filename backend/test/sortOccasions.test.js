const test = require('node:test');
const assert = require('node:assert/strict');
const { sortOccasions } = require('../src/utils/sortOccasions');

const make = (title, priority, date, startTime) => ({ title, priority, date, startTime });

test('High comes before Medium before Low regardless of date', () => {
  const sorted = sortOccasions([
    make('low-early', 'Low', '2026-01-01', '08:00'),
    make('high-late', 'High', '2026-12-31', '08:00'),
    make('medium', 'Medium', '2026-06-01', '08:00'),
  ]);
  assert.deepEqual(sorted.map((e) => e.title), ['high-late', 'medium', 'low-early']);
});

test('inside one priority the nearest date comes first', () => {
  const sorted = sortOccasions([
    make('later', 'High', '2026-12-10', '09:00'),
    make('sooner', 'High', '2026-12-02', '09:00'),
  ]);
  assert.deepEqual(sorted.map((e) => e.title), ['sooner', 'later']);
});

test('same priority and date: earliest start time first', () => {
  const sorted = sortOccasions([
    make('afternoon', 'Medium', '2026-12-02', '15:00'),
    make('morning', 'Medium', '2026-12-02', '09:30'),
  ]);
  assert.deepEqual(sorted.map((e) => e.title), ['morning', 'afternoon']);
});

test('accepts Date objects and ISO strings, and does not mutate the input', () => {
  const input = [
    make('b', 'High', new Date('2026-12-05T00:00:00.000Z'), '10:00'),
    make('a', 'High', '2026-12-04T00:00:00.000Z', '10:00'),
  ];
  const copy = [...input];
  const sorted = sortOccasions(input);
  assert.deepEqual(sorted.map((e) => e.title), ['a', 'b']);
  assert.deepEqual(input, copy);
});
