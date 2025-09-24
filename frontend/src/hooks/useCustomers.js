import { useQuery, useMutation, useQueryClient } from 'react-query'
import { customerAPI } from '../services/api'
import toast from 'react-hot-toast'

// Get all customers
export const useCustomers = (params = {}) => {
  return useQuery(
    ['customers', params],
    () => customerAPI.getCustomers(params),
    {
      keepPreviousData: true,
    }
  )
}

// Get single customer
export const useCustomer = (id) => {
  return useQuery(
    ['customer', id],
    () => customerAPI.getCustomer(id),
    {
      enabled: !!id,
    }
  )
}

// Search customers
export const useSearchCustomers = (query) => {
  return useQuery(
    ['customers', 'search', query],
    () => customerAPI.searchCustomers(query),
    {
      enabled: !!query && query.length > 2,
      keepPreviousData: true,
    }
  )
}

// Get customers with multiple addresses
export const useCustomersWithMultipleAddresses = () => {
  return useQuery(
    ['customers', 'multiple-addresses'],
    () => customerAPI.getCustomersWithMultipleAddresses()
  )
}

// Get customers with single address
export const useCustomersWithSingleAddress = () => {
  return useQuery(
    ['customers', 'single-address'],
    () => customerAPI.getCustomersWithSingleAddress()
  )
}

// Create customer mutation
export const useCreateCustomer = () => {
  const queryClient = useQueryClient()
  
  return useMutation(customerAPI.createCustomer, {
    onSuccess: () => {
      queryClient.invalidateQueries(['customers'])
      toast.success('Customer created successfully!')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to create customer'
      toast.error(message)
    },
  })
}

// Update customer mutation
export const useUpdateCustomer = () => {
  const queryClient = useQueryClient()
  
  return useMutation(
    ({ id, data }) => customerAPI.updateCustomer(id, data),
    {
      onSuccess: (_, { id }) => {
        queryClient.invalidateQueries(['customers'])
        queryClient.invalidateQueries(['customer', id])
        toast.success('Customer updated successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.detail || 'Failed to update customer'
        toast.error(message)
      },
    }
  )
}

// Delete customer mutation
export const useDeleteCustomer = () => {
  const queryClient = useQueryClient()
  
  return useMutation(customerAPI.deleteCustomer, {
    onSuccess: () => {
      queryClient.invalidateQueries(['customers'])
      toast.success('Customer deleted successfully!')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to delete customer'
      toast.error(message)
    },
  })
}





