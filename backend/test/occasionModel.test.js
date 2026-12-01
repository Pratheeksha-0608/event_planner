const test = require('node:test');
const assert = require('node:assert/strict');
const Occasion = require('../src/models/Occasion.model');
const mongoose = require('mongoose');

const valid = {
  user: new mongoose.Types.ObjectId(),
  title: 'Project demo',
  date: '2026-12-05',
  startTime: '10:00',
  endTime: '11:00',
  priority: 'High',
};

test('a complete event passes validation and gets defaults', () => {
  const doc = new Occasion(valid);
  assert.equal(doc.validateSync(), undefined);
  assert.equal(doc.status, 'Pending');
  assert.equal(doc.category, 'General');
});

test('title and date are required', () => {
  const err = new Occasion({ ...valid, title: '', date: undefined }).validateSync();
  assert.ok(err.errors.title);
  assert.ok(err.errors.date);
});

test('end time must be later than start time', () => {
  const err = new Occasion({ ...valid, startTime: '12:00', endTime: '11:00' }).validateSync();
  assert.equal(err.errors.endTime.message, 'End time must be later than start time');
});

test('priority and status only accept the allowed values', () => {
  const err = new Occasion({ ...valid, priority: 'Urgent', status: 'Done' }).validateSync();
  assert.ok(err.errors.priority);
  assert.ok(err.errors.status);
});

test('time must use HH:mm', () => {
  const err = new Occasion({ ...valid, startTime: '9am' }).validateSync();
  assert.ok(err.errors.startTime);
});
