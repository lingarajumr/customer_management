import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useCustomer, useCreateCustomer, useUpdateCustomer } from '../hooks/useCustomers'
import { addressAPI } from '../services/api'
import { formatPhoneNumber, isValidEmail, isValidPhone } from '../utils/helpers'

const CustomerForm = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id

  const { data: customerData, isLoading: customerLoading } = useCustomer(id)
  const createCustomerMutation = useCreateCustomer()
  const updateCustomerMutation = useUpdateCustomer()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      is_active: true,
      street_address: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'United States',
    },
  })

  // Reset form when customer data loads
  useEffect(() => {
    if (customerData?.data && isEdit) {
      const customer = customerData.data
      reset({
        first_name: customer.first_name || '',
        last_name: customer.last_name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        is_active: customer.is_active ?? true,
        street_address: customer.addresses?.[0]?.street_address || '',
        city: customer.addresses?.[0]?.city || '',
        state: customer.addresses?.[0]?.state || '',
        postal_code: customer.addresses?.[0]?.postal_code || '',
        country: customer.addresses?.[0]?.country || 'United States',
      })
    }
  }, [customerData, isEdit, reset])

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        // For edit, we need to update customer and address separately
        const updatedCustomerPayload = {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          is_active: data.is_active,
        }
        await updateCustomerMutation.mutateAsync({ id, data: updatedCustomerPayload })

        // Update or create an address while respecting unique (customer, address_type)
        const existingAddresses = customerData?.data?.addresses || []
        const existingPrimary = existingAddresses.find(a => a.is_primary) || existingAddresses[0]
        const addrPayload = {
          customer: Number(id),
          address_type: existingPrimary?.address_type || 'home',
          street_address: data.street_address,
          city: data.city,
          state: data.state,
          postal_code: data.postal_code,
          country: data.country || 'United States',
          is_primary: true,
        }
        try {
          if (existingPrimary?.id) {
            await addressAPI.updateAddress(existingPrimary.id, addrPayload)
          } else if (data.street_address && data.city && data.state && data.postal_code) {
            await addressAPI.createAddress(addrPayload)
          }
        } catch (e) {
          // address errors are non-fatal for customer edit; surfaced via interceptor/toasts
        }
        navigate(`/customers/${id}`)
      } else {
        // For create, use the create customer API that handles address
        const customerData = {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          is_active: data.is_active,
          street_address: data.street_address,
          city: data.city,
          state: data.state,
          postal_code: data.postal_code,
          country: data.country,
        }
        const result = await createCustomerMutation.mutateAsync(customerData)
        navigate(`/customers/${result.data.id}`)
      }
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  const isLoading = customerLoading || createCustomerMutation.isLoading || updateCustomerMutation.isLoading

  if (isEdit && customerLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="card-header">
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Customer' : 'Add New Customer'}
          </h1>
          <p className="text-gray-600">
            {isEdit ? 'Update customer information' : 'Create a new customer record'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card-body space-y-6">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="form-group">
                <label className="form-label">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.first_name ? 'border-red-500' : ''}`}
                  {...register('first_name', { 
                    required: 'First name is required',
                    minLength: { value: 2, message: 'First name must be at least 2 characters' }
                  })}
                />
                {errors.first_name && (
                  <p className="form-error">{errors.first_name.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.last_name ? 'border-red-500' : ''}`}
                  {...register('last_name', { 
                    required: 'Last name is required',
                    minLength: { value: 2, message: 'Last name must be at least 2 characters' }
                  })}
                />
                {errors.last_name && (
                  <p className="form-error">{errors.last_name.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  className={`form-input ${errors.email ? 'border-red-500' : ''}`}
                  {...register('email', { 
                    required: 'Email is required',
                    validate: (value) => isValidEmail(value) || 'Please enter a valid email address'
                  })}
                />
                {errors.email && (
                  <p className="form-error">{errors.email.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  className={`form-input ${errors.phone ? 'border-red-500' : ''}`}
                  {...register('phone', { 
                    required: 'Phone number is required',
                    validate: (value) => isValidPhone(value) || 'Please enter a valid phone number'
                  })}
                />
                {errors.phone && (
                  <p className="form-error">{errors.phone.message}</p>
                )}
              </div>

              <div className="form-group sm:col-span-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    {...register('is_active')}
                  />
                  <span className="ml-2 text-sm text-gray-700">Active customer</span>
                </label>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="form-group sm:col-span-2">
                <label className="form-label">
                  Street Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.street_address ? 'border-red-500' : ''}`}
                  {...register('street_address', { 
                    required: 'Street address is required',
                    minLength: { value: 5, message: 'Street address must be at least 5 characters' }
                  })}
                />
                {errors.street_address && (
                  <p className="form-error">{errors.street_address.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.city ? 'border-red-500' : ''}`}
                  {...register('city', { 
                    required: 'City is required',
                    minLength: { value: 2, message: 'City must be at least 2 characters' }
                  })}
                />
                {errors.city && (
                  <p className="form-error">{errors.city.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  State <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.state ? 'border-red-500' : ''}`}
                  {...register('state', { 
                    required: 'State is required',
                    minLength: { value: 2, message: 'State must be at least 2 characters' }
                  })}
                />
                {errors.state && (
                  <p className="form-error">{errors.state.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Postal Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.postal_code ? 'border-red-500' : ''}`}
                  {...register('postal_code', { 
                    required: 'Postal code is required',
                    pattern: {
                      value: /^[0-9]{5}(-[0-9]{4})?$/,
                      message: 'Please enter a valid postal code (e.g., 12345 or 12345-6789)'
                    }
                  })}
                />
                {errors.postal_code && (
                  <p className="form-error">{errors.postal_code.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  className="form-input"
                  {...register('country')}
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner mr-2" />
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                isEdit ? 'Update Customer' : 'Create Customer'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CustomerForm





