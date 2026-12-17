import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

export async function getTickets(config = {}) {
  const response = await api.get('/tickets', config)
  return response.data
}

export async function getTicket(id) {
  const response = await api.get(`/tickets/${id}`)
  return response.data
}

export async function createTicket(ticket) {
  const response = await api.post('/tickets', ticket)
  return response.data
}

export async function updateTicket(id, changes) {
  const response = await api.put(`/tickets/${id}`, changes)
  return response.data
}

export async function deleteTicket(id) {
  const response = await api.delete(`/tickets/${id}`)
  return response.data
}
