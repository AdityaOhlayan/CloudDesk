const express = require('express');
const {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
} = require('../controllers/ticketController');
const {
  validateTicket,
  validateTicketId,
} = require('../middleware/validateTicket');

const router = express.Router();

router
  .route('/')
  .get(getTickets)
  .post(validateTicket(), createTicket);

router
  .route('/:id')
  .all(validateTicketId)
  .get(getTicket)
  .put(validateTicket({ partial: true }), updateTicket)
  .delete(deleteTicket);

module.exports = router;
