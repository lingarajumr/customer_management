import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { orderAPI } from '../services/api'

const OrderForm = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const location = useLocation()
  const customerIdFromPath = id
  const searchParams = new URLSearchParams(location.search)
  const customerIdFromQuery = searchParams.get('customer')
  const customerId = customerIdFromPath || customerIdFromQuery || ''

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      customer: customerId || '',
      order_number: '',
      status: 'pending',
      total_amount: '',
      shipping_address: '',
      billing_address: '',
      delivery_date: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (customerId) {
      reset((prev) => ({ ...prev, customer: customerId }))
    }
  }, [customerId, reset])

  const onSubmit = async (values) => {
    const payload = { ...values }
    // Coerce numeric fields
    if (payload.customer !== '') payload.customer = Number(payload.customer)
    if (payload.total_amount !== '') payload.total_amount = Number(payload.total_amount)
    if (payload.shipping_address === '') delete payload.shipping_address
    if (payload.billing_address === '') delete payload.billing_address
    if (!payload.delivery_date) delete payload.delivery_date

    try {
      const res = await orderAPI.createOrder(payload)
      const backTo = payload.customer ? `/customers/${payload.customer}` : '/orders'
      navigate(backTo)
      return res
    } catch (e) {
      // Error toasts are handled by interceptor in api.js
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="card-header">
          <h1 className="text-2xl font-bold text-gray-900">Add Order</h1>
          <p className="text-gray-600">Create a new order</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="card-body space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-group sm:col-span-2">
              <label className="form-label">Customer ID<span className="text-red-500"> *</span></label>
              <input type="number" className={`form-input ${errors.customer ? 'border-red-500' : ''}`} placeholder="Enter customer ID" {...register('customer', { required: 'Customer ID is required' })} />
              {errors.customer && <p className="form-error">{errors.customer.message}</p>}
              {customerId && (<p className="form-help">Linked to customer #{customerId}</p>)}
            </div>

            <div className="form-group">
              <label className="form-label">Order Number<span className="text-red-500"> *</span></label>
              <input type="text" className={`form-input ${errors.order_number ? 'border-red-500' : ''}`} {...register('order_number', { required: 'Order number is required' })} />
              {errors.order_number && <p className="form-error">{errors.order_number.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input form-select" {...register('status')}> 
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="returned">Returned</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Total Amount<span className="text-red-500"> *</span></label>
              <input type="number" step="0.01" className={`form-input ${errors.total_amount ? 'border-red-500' : ''}`} {...register('total_amount', { required: 'Total amount is required', min: { value: 0, message: 'Must be >= 0' } })} />
              {errors.total_amount && <p className="form-error">{errors.total_amount.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Shipping Address ID</label>
              <input type="number" className="form-input" placeholder="Optional" {...register('shipping_address')} />
            </div>

            <div className="form-group">
              <label className="form-label">Billing Address ID</label>
              <input type="number" className="form-input" placeholder="Optional" {...register('billing_address')} />
            </div>

            <div className="form-group">
              <label className="form-label">Delivery Date</label>
              <input type="datetime-local" className="form-input" {...register('delivery_date')} />
            </div>

            <div className="form-group sm:col-span-2">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows={3} {...register('notes')} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
            <Link to={customerId ? `/customers/${customerId}` : '/orders'} className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Create Order'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default OrderForm


