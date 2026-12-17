const test = require('node:test');
const assert = require('node:assert/strict');
const Ticket = require('../src/models/Ticket');

test('ticket requires title, description, and requestedBy', async () => {
  await assert.rejects(new Ticket().validate(), (error) => {
    assert.equal(error.name, 'ValidationError');
    assert.deepEqual(
      Object.keys(error.errors).sort(),
      ['description', 'requestedBy', 'title']
    );
    return true;
  });
});

test('ticket defaults to Other category, Medium priority, and Open status', async () => {
  const ticket = new Ticket({
    title: 'Cannot access email',
    description: 'Email login fails.',
    requestedBy: 'Sam',
  });

  assert.equal(ticket.category, 'Other');
  assert.equal(ticket.priority, 'Medium');
  assert.equal(ticket.status, 'Open');
  await ticket.validate();
  assert.equal(Ticket.schema.options.timestamps, true);
  assert.ok(Ticket.schema.path('createdAt'));
  assert.ok(Ticket.schema.path('updatedAt'));
});

test('ticket enforces title and description length limits', async () => {
  const ticket = new Ticket({
    title: 't'.repeat(101),
    description: 'd'.repeat(1001),
    requestedBy: 'Sam',
  });

  await assert.rejects(ticket.validate(), (error) => {
    assert.equal(error.name, 'ValidationError');
    assert.ok(error.errors.title);
    assert.ok(error.errors.description);
    return true;
  });
});

test('ticket rejects values outside the supported category, priority, and status lists', async () => {
  const ticket = new Ticket({
    title: 'Cannot access email',
    description: 'Email login fails.',
    requestedBy: 'Sam',
    category: 'Other value',
    priority: 'Urgent',
    status: 'Pending',
  });

  await assert.rejects(ticket.validate(), (error) => {
    assert.equal(error.name, 'ValidationError');
    assert.ok(error.errors.category);
    assert.ok(error.errors.priority);
    assert.ok(error.errors.status);
    return true;
  });
});
