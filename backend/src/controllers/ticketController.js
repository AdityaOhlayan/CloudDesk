const Ticket = require('../models/Ticket');

const ticketFields = ['status', 'priority', 'category'];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function queryValue(query, name, allowedValues) {
  const value = query[name];
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string' || !allowedValues.includes(value)) {
    const error = new Error(`Invalid ${name} filter.`);
    error.statusCode = 400;
    throw error;
  }

  return value;
}

async function getTickets(req, res) {
  const filter = {};
  const filterValues = {
    status: ['Open', 'In Progress', 'Resolved', 'Closed'],
    priority: ['Low', 'Medium', 'High', 'Critical'],
    category: ['Hardware', 'Software', 'Network', 'Access', 'Other'],
  };

  for (const field of ticketFields) {
    const value = queryValue(req.query, field, filterValues[field]);
    if (value !== undefined) {
      filter[field] = value;
    }
  }

  const search = req.query.search;
  if (search !== undefined) {
    if (typeof search !== 'string') {
      const error = new Error('Search must be a single string.');
      error.statusCode = 400;
      throw error;
    }

    const term = search.trim();
    if (term) {
      const searchPattern = new RegExp(escapeRegex(term), 'i');
      filter.$or = [
        { title: searchPattern },
        { description: searchPattern },
        { requestedBy: searchPattern },
      ];
    }
  }

  const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
  return res.status(200).json(tickets);
}

async function getTicket(req, res) {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found.' });
  }
  return res.status(200).json(ticket);
}

async function createTicket(req, res) {
  const ticket = await Ticket.create(req.validatedTicket);
  return res.status(201).json(ticket);
}

async function updateTicket(req, res) {
  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    req.validatedTicket,
    { new: true, runValidators: true }
  );
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found.' });
  }
  return res.status(200).json(ticket);
}

async function deleteTicket(req, res) {
  const ticket = await Ticket.findByIdAndDelete(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found.' });
  }
  return res.status(200).json({ message: 'Ticket deleted successfully.' });
}

module.exports = {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
};
