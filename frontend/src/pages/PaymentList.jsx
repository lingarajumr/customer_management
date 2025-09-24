import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  CreditCard,
  User,
  Calendar,
  DollarSign
} from 'lucide-react'
import { useQuery } from 'react-query'
import { paymentAPI } from '../services/api'
import { formatDate, formatCurrency, debounce } from '../utils/helpers'

const PaymentList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    customer: '',
    payment_method: '',
    status: '',
    payment_date: '',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('-payment_date')

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((term) => {
      setSearchTerm(term)
      setCurrentPage(1)
    }, 300),
    []
  )

  // Build query parameters
  const queryParams = {
    page: currentPage,
    ordering: sortBy,
    ...Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== '')
    ),
  }

  if (searchTerm) {
    queryParams.search = searchTerm
  }

  const { data, isLoading, error } = useQuery(
    ['payments', queryParams],
    () => paymentAPI.getPayments(queryParams),
    {
      keepPreviousData: true,
    }
  )

  const payments = data?.data?.results || []
  const totalPages = Math.ceil((data?.data?.count || 0) / 20)

  const handleSearch = (e) => {
    debouncedSearch(e.target.value)
  }

  const handleFilterChange = (key, value) => {
    if (key === 'customer') {
      const trimmed = value.trim()
      // If numeric, treat as customer ID filter; otherwise, use search term
      if (/^\d+$/.test(trimmed)) {
        setFilters(prev => ({ ...prev, customer: trimmed }))
      } else {
        setFilters(prev => ({ ...prev, customer: '' }))
        setSearchTerm(trimmed)
      }
      setCurrentPage(1)
      return
    }
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters({
      customer: '',
      payment_method: '',
      status: '',
      payment_date: '',
    })
    setSearchTerm('')
    setCurrentPage(1)
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '') || searchTerm

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'badge-warning', text: 'Pending' },
      completed: { class: 'badge-success', text: 'Completed' },
      failed: { class: 'badge-danger', text: 'Failed' },
      refunded: { class: 'badge-gray', text: 'Refunded' },
      cancelled: { class: 'badge-danger', text: 'Cancelled' },
    }
    
    const config = statusConfig[status] || { class: 'badge-gray', text: status }
    return <span className={`badge ${config.class}`}>{config.text}</span>
  }

  const getMethodBadge = (method) => {
    const methodConfig = {
      credit_card: { class: 'badge-primary', text: 'Credit Card' },
      debit_card: { class: 'badge-primary', text: 'Debit Card' },
      paypal: { class: 'badge-primary', text: 'PayPal' },
      bank_transfer: { class: 'badge-secondary', text: 'Bank Transfer' },
      cash: { class: 'badge-gray', text: 'Cash' },
      check: { class: 'badge-gray', text: 'Check' },
      other: { class: 'badge-gray', text: 'Other' },
    }
    
    const config = methodConfig[method] || { class: 'badge-gray', text: method }
    return <span className={`badge ${config.class}`}>{config.text}</span>
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading payments</h3>
          <p className="text-gray-500">There was an error loading the payment data. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-gray-600">Manage customer payments</p>
        </div>
        <Link
          to="/payments/new"
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Payment
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search payments by transaction ID, customer..."
                className="form-input pl-10"
                onChange={handleSearch}
                defaultValue={searchTerm}
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="form-label">Customer ID</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter customer ID or name"
                  value={filters.customer}
                  onChange={(e) => handleFilterChange('customer', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Payment Method</label>
                <select
                  className="form-input form-select"
                  value={filters.payment_method}
                  onChange={(e) => handleFilterChange('payment_method', e.target.value)}
                >
                  <option value="">All Methods</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="paypal">PayPal</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="check">Check</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="form-label">Status</label>
                <select
                  className="form-input form-select"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="form-label">Payment Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.payment_date}
                  onChange={(e) => handleFilterChange('payment_date', e.target.value)}
                />
              </div>
            </div>

            {/* Filter Actions */}
            {hasActiveFilters && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Filters applied</span>
                </div>
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              {isLoading ? 'Loading...' : `${data?.data?.count || 0} payments found`}
            </h3>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select
                className="form-input form-select text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="-payment_date">Newest first</option>
                <option value="payment_date">Oldest first</option>
                <option value="amount">Amount Low to High</option>
                <option value="-amount">Amount High to Low</option>
                <option value="status">Status A-Z</option>
                <option value="-status">Status Z-A</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card-body p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner" />
            </div>
          ) : payments.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {payments.map((payment) => (
                <div key={payment.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                          <CreditCard className="h-6 w-6 text-orange-600" />
                        </div>
                      </div>

                      {/* Payment Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-lg font-medium text-gray-900">
                            #{payment.transaction_id}
                          </h4>
                          {getStatusBadge(payment.status)}
                          {getMethodBadge(payment.payment_method)}
                        </div>
                        
                        <div className="space-y-1">
                          <p className="text-gray-600">
                            <User className="inline h-4 w-4 mr-1" />
                            {payment.customer_name || 'Unknown Customer'}
                          </p>
                          <p className="text-gray-600">
                            <DollarSign className="inline h-4 w-4 mr-1" />
                            {formatCurrency(payment.amount)}
                          </p>
                          <p className="text-sm text-gray-500">
                            <Calendar className="inline h-4 w-4 mr-1" />
                            Paid on {formatDate(payment.payment_date)}
                          </p>
                          {payment.order_number && (
                            <p className="text-sm text-gray-500">
                              Order: #{payment.order_number}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/payments/${payment.id}`}
                        className="btn btn-secondary btn-sm"
                        title="View payment details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/payments/${payment.id}/edit`}
                        className="btn btn-secondary btn-sm"
                        title="Edit payment"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete payment #${payment.transaction_id}?`)) {
                            // TODO: Implement delete payment
                            console.log('Delete payment:', payment.id)
                          }
                        }}
                        className="btn btn-danger btn-sm"
                        title="Delete payment"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <CreditCard className="h-12 w-12 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No payments found</h3>
              <p className="text-gray-500 mb-4">
                {hasActiveFilters 
                  ? 'Try adjusting your search criteria or clear the filters.'
                  : 'Get started by adding your first payment.'
                }
              </p>
              {!hasActiveFilters && (
                <Link to="/payments/new" className="btn btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Payment
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="card-footer">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="btn btn-secondary btn-sm"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="btn btn-secondary btn-sm"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PaymentList





