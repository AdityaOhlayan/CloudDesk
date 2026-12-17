const allowedFields = [
  'title',
  'description',
  'category',
  'priority',
  'status',
  'requestedBy',
];

const fieldRules = {
  title: { required: true, maxLength: 100 },
  description: { required: true, maxLength: 1000 },
  category: {
    values: ['Hardware', 'Software', 'Network', 'Access', 'Other'],
  },
  priority: { values: ['Low', 'Medium', 'High', 'Critical'] },
  status: { values: ['Open', 'In Progress', 'Resolved', 'Closed'] },
  requestedBy: { required: true },
};

function createBadRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateTicket({ partial = false } = {}) {
  return function ticketInputValidator(req, res, next) {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(createBadRequest('Request body must be a JSON object.'));
    }

    const unknownFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );
    if (unknownFields.length > 0) {
      return next(
        createBadRequest(`Unexpected field: ${unknownFields[0]}.`)
      );
    }

    const fields = Object.keys(body);
    if (partial && fields.length === 0) {
      return next(createBadRequest('Provide at least one field to update.'));
    }

    const validatedTicket = {};

    for (const field of allowedFields) {
      const rule = fieldRules[field];
      const value = body[field];

      if (value === undefined) {
        if (!partial && rule.required) {
          return next(createBadRequest(`${field} is required.`));
        }
        continue;
      }

      if (typeof value !== 'string') {
        return next(createBadRequest(`${field} must be a string.`));
      }

      const normalizedValue = value.trim();
      if (rule.required && normalizedValue.length === 0) {
        return next(createBadRequest(`${field} cannot be empty.`));
      }
      if (rule.maxLength && normalizedValue.length > rule.maxLength) {
        return next(
          createBadRequest(
            `${field} cannot exceed ${rule.maxLength} characters.`
          )
        );
      }
      if (rule.values && !rule.values.includes(normalizedValue)) {
        return next(
          createBadRequest(
            `${field} must be one of: ${rule.values.join(', ')}.`
          )
        );
      }

      validatedTicket[field] = normalizedValue;
    }

    req.validatedTicket = validatedTicket;
    return next();
  };
}

function validateTicketId(req, res, next) {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return next(createBadRequest('Ticket ID must be a valid MongoDB ID.'));
  }
  return next();
}

module.exports = { validateTicket, validateTicketId };
