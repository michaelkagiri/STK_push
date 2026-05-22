// src/services/mpesa.js
import axios from 'axios'

const api = axios.create({ baseURL: '/api/mpesa' })

export const stkPush = (data) => api.post('/stk-push', data)
export const queryTransaction = (checkoutRequestId) =>
  api.post('/query', { checkoutRequestId })
export const getTransactions = () => api.get('/transactions')
export const healthCheck = () => axios.get('/health')
