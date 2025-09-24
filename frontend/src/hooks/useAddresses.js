import { useQuery, useMutation, useQueryClient } from 'react-query'
import { addressAPI } from '../services/api'
import toast from 'react-hot-toast'

// Get all addresses
export const useAddresses = (params = {}) => {
  return useQuery(
    ['addresses', params],
    () => addressAPI.getAddresses(params),
    {
      keepPreviousData: true,
    }
  )
}

// Get single address
export const useAddress = (id) => {
  return useQuery(
    ['address', id],
    () => addressAPI.getAddress(id),
    {
      enabled: !!id,
    }
  )
}

// Get addresses by customer
export const useAddressesByCustomer = (customerId) => {
  return useQuery(
    ['addresses', 'customer', customerId],
    () => addressAPI.getAddressesByCustomer(customerId),
    {
      enabled: !!customerId,
    }
  )
}

// Create address mutation
export const useCreateAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation(addressAPI.createAddress, {
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries(['addresses'])
      queryClient.invalidateQueries(['customers'])
      if (variables.customer) {
        queryClient.invalidateQueries(['addresses', 'customer', variables.customer])
      }
      toast.success('Address created successfully!')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to create address'
      toast.error(message)
    },
  })
}

// Update address mutation
export const useUpdateAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation(
    ({ id, data }) => addressAPI.updateAddress(id, data),
    {
      onSuccess: (_, { id, data }) => {
        queryClient.invalidateQueries(['addresses'])
        queryClient.invalidateQueries(['customers'])
        if (data.customer) {
          queryClient.invalidateQueries(['addresses', 'customer', data.customer])
        }
        toast.success('Address updated successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.detail || 'Failed to update address'
        toast.error(message)
      },
    }
  )
}

// Delete address mutation
export const useDeleteAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation(addressAPI.deleteAddress, {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries(['addresses'])
      queryClient.invalidateQueries(['customers'])
      toast.success('Address deleted successfully!')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to delete address'
      toast.error(message)
    },
  })
}

// Set primary address mutation
export const useSetPrimaryAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation(addressAPI.setPrimary, {
    onSuccess: (_, id) => {
      queryClient.invalidateQueries(['addresses'])
      queryClient.invalidateQueries(['customers'])
      toast.success('Primary address updated successfully!')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to update primary address'
      toast.error(message)
    },
  })
}





