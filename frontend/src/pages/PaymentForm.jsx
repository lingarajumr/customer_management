import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { paymentAPI } from '../services/api'

const PaymentForm = () => {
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
      order: '',
      payment_method: 'credit_card',
      amount: '',
      status: 'pending',
      transaction_id: '',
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
    if (payload.customer !== '') payload.customer = Number(payload.customer)
    if (payload.order === '') delete payload.order
    else payload.order = Number(payload.order)
    if (payload.amount !== '') payload.amount = Number(payload.amount)

    try {
      const res = await paymentAPI.createPayment(payload)
      const backTo = payload.customer ? `/customers/${payload.customer}` : '/payments'
      navigate(backTo)
      return res
    } catch (e) {
      // handled by interceptor
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="card-header">
          <h1 className="text-2xl font-bold text-gray-900">Add Payment</h1>
          <p className="text-gray-600">Record a payment</p>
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
              <label className="form-label">Order ID</label>
              <input type="number" className="form-input" placeholder="Optional" {...register('order')} />
            </div>

            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-input form-select" {...register('payment_method')}>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="paypal">PayPal</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="check">Check</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Amount<span className="text-red-500"> *</span></label>
              <input type="number" step="0.01" className={`form-input ${errors.amount ? 'border-red-500' : ''}`} {...register('amount', { required: 'Amount is required', min: { value: 0, message: 'Must be >= 0' } })} />
              {errors.amount && <p className="form-error">{errors.amount.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input form-select" {...register('status')}>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="form-group sm:col-span-2">
              <label className="form-label">Transaction ID<span className="text-red-500"> *</span></label>
              <input type="text" className={`form-input ${errors.transaction_id ? 'border-red-500' : ''}`} {...register('transaction_id', { required: 'Transaction ID is required' })} />
              {errors.transaction_id && <p className="form-error">{errors.transaction_id.message}</p>}
            </div>

            <div className="form-group sm:col-span-2">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows={3} {...register('notes')} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
            <Link to={customerId ? `/customers/${customerId}` : '/payments'} className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Create Payment'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PaymentForm


