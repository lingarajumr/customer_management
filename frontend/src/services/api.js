import axios from 'axios'

const API_BASE_URL = '/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth tokens here if needed
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Customer API
export const customerAPI = {
  // Get all customers with filters
  getCustomers: (params = {}) => api.get('/customers/', { params }),
  
  // Get customer by ID
  getCustomer: (id) => api.get(`/customers/${id}/`),
  
  // Create new customer
  createCustomer: (data) => api.post('/customers/', data),
  
  // Update customer
  updateCustomer: (id, data) => api.put(`/customers/${id}/`, data),
  
  // Delete customer
  deleteCustomer: (id) => api.delete(`/customers/${id}/`),
  
  // Search customers
  searchCustomers: (query) => api.get('/customers/search/', { params: { q: query } }),
  
  // Get customers with multiple addresses
  getCustomersWithMultipleAddresses: () => api.get('/customers/multiple_addresses/'),
  
  // Get customers with single address
  getCustomersWithSingleAddress: () => api.get('/customers/single_address/'),
  
  // Get customer addresses
  getCustomerAddresses: (id) => api.get(`/customers/${id}/addresses/`),
  
  // Add address to customer
  addCustomerAddress: (id, data) => api.post(`/customers/${id}/add_address/`, data),
  
  // Get customer orders
  getCustomerOrders: (id) => api.get(`/customers/${id}/orders/`),
  
  // Get customer payments
  getCustomerPayments: (id) => api.get(`/customers/${id}/payments/`),
}

// Address API
export const addressAPI = {
  // Get all addresses with filters
  getAddresses: (params = {}) => api.get('/addresses/', { params }),
  
  // Get address by ID
  getAddress: (id) => api.get(`/addresses/${id}/`),
  
  // Create new address
  createAddress: (data) => api.post('/addresses/', data),
  
  // Update address
  updateAddress: (id, data) => api.put(`/addresses/${id}/`, data),
  
  // Delete address
  deleteAddress: (id) => api.delete(`/addresses/${id}/`),
  
  // Set address as primary
  setPrimary: (id) => api.post(`/addresses/${id}/set_primary/`),
  
  // Get addresses by customer
  getAddressesByCustomer: (customerId) => api.get('/addresses/by_customer/', { params: { customer_id: customerId } }),
}

// Order API
export const orderAPI = {
  // Get all orders with filters
  getOrders: (params = {}) => api.get('/orders/', { params }),
  
  // Get order by ID
  getOrder: (id) => api.get(`/orders/${id}/`),
  
  // Create new order
  createOrder: (data) => api.post('/orders/', data),
  
  // Update order
  updateOrder: (id, data) => api.put(`/orders/${id}/`, data),
  
  // Delete order
  deleteOrder: (id) => api.delete(`/orders/${id}/`),
}

// Payment API
export const paymentAPI = {
  // Get all payments with filters
  getPayments: (params = {}) => api.get('/payments/', { params }),
  
  // Get payment by ID
  getPayment: (id) => api.get(`/payments/${id}/`),
  
  // Create new payment
  createPayment: (data) => api.post('/payments/', data),
  
  // Update payment
  updatePayment: (id, data) => api.put(`/payments/${id}/`, data),
  
  // Delete payment
  deletePayment: (id) => api.delete(`/payments/${id}/`),
}

export default api





