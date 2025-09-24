import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { useAddress, useCreateAddress, useUpdateAddress } from '../hooks/useAddresses'

const AddressForm = () => {
  const navigate = useNavigate()
  const { id, addressId } = useParams()
  const location = useLocation()

  // Determine mode and source for customerId
  const isEdit = !!addressId || (location.pathname.includes('/addresses/') && !location.pathname.endsWith('/new'))
  const customerIdFromPath = id
  const searchParams = new URLSearchParams(location.search)
  const customerIdFromQuery = searchParams.get('customer')
  const customerId = customerIdFromPath || customerIdFromQuery || ''

  // For edit mode, read /addresses/:id/edit route param name
  const editIdMatch = location.pathname.match(/\/addresses\/(\d+)\/edit/)
  const editAddressId = editIdMatch ? editIdMatch[1] : addressId

  const { data: addressData, isLoading: isLoadingAddress } = useAddress(isEdit ? editAddressId : undefined)
  const createMutation = useCreateAddress()
  const updateMutation = useUpdateAddress()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      customer: customerId || '',
      address_type: 'home',
      street_address: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'United States',
      is_primary: false,
    },
  })

  useEffect(() => {
    if (isEdit && addressData?.data) {
      const a = addressData.data
      reset({
        customer: a.customer,
        address_type: a.address_type,
        street_address: a.street_address,
        city: a.city,
        state: a.state,
        postal_code: a.postal_code,
        country: a.country,
        is_primary: a.is_primary,
      })
    } else if (customerId) {
      reset((prev) => ({ ...prev, customer: customerId }))
    }
  }, [isEdit, addressData, reset, customerId])

  const onSubmit = async (values) => {
    try {
      if (isEdit && editAddressId) {
        await updateMutation.mutateAsync({ id: editAddressId, data: values })
      } else {
        await createMutation.mutateAsync(values)
      }
      const backTo = customerId ? `/customers/${customerId}` : '/addresses'
      navigate(backTo)
    } catch (e) {
      // errors handled by toast in hooks
    }
  }

  if (isEdit && isLoadingAddress) {
    return (
      <div className="flex items-center justify-center py-12"><div className="spinner" /></div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="card-header">
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Address' : 'Add Address'}
          </h1>
          <p className="text-gray-600">
            {isEdit ? 'Update the address details' : 'Create a new address for the customer'}
          </p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="card-body space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-group sm:col-span-2">
              <label className="form-label">Customer ID<span className="text-red-500"> *</span></label>
              <input
                type="number"
                className={`form-input ${errors.customer ? 'border-red-500' : ''}`}
                placeholder="Enter customer ID"
                {...register('customer', { required: 'Customer ID is required' })}
              />
              {errors.customer && <p className="form-error">{errors.customer.message}</p>}
              {customerId && (
                <p className="form-help">Linked to customer #{customerId}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Address Type</label>
              <select className="form-input form-select" {...register('address_type')}>
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="billing">Billing</option>
                <option value="shipping">Shipping</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group sm:col-span-2">
              <label className="form-label">Street Address<span className="text-red-500"> *</span></label>
              <input
                type="text"
                className={`form-input ${errors.street_address ? 'border-red-500' : ''}`}
                {...register('street_address', { required: 'Street address is required', minLength: { value: 3, message: 'Min 3 characters' } })}
              />
              {errors.street_address && <p className="form-error">{errors.street_address.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">City<span className="text-red-500"> *</span></label>
              <input type="text" className={`form-input ${errors.city ? 'border-red-500' : ''}`} {...register('city', { required: 'City is required' })} />
              {errors.city && <p className="form-error">{errors.city.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">State<span className="text-red-500"> *</span></label>
              <input type="text" className={`form-input ${errors.state ? 'border-red-500' : ''}`} {...register('state', { required: 'State is required' })} />
              {errors.state && <p className="form-error">{errors.state.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Postal Code<span className="text-red-500"> *</span></label>
              <input type="text" className={`form-input ${errors.postal_code ? 'border-red-500' : ''}`} {...register('postal_code', { required: 'Postal code is required' })} />
              {errors.postal_code && <p className="form-error">{errors.postal_code.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Country</label>
              <input type="text" className="form-input" {...register('country')} />
            </div>

            <div className="form-group sm:col-span-2">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" {...register('is_primary')} />
                <span className="ml-2 text-sm text-gray-700">Set as primary address</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
            <Link to={customerId ? `/customers/${customerId}` : '/addresses'} className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting || createMutation.isLoading || updateMutation.isLoading}>
              {(isSubmitting || createMutation.isLoading || updateMutation.isLoading) ? 'Saving...' : (isEdit ? 'Update Address' : 'Create Address')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddressForm





