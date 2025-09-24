import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  MapPin,
  User,
  Star
} from 'lucide-react'
import { useAddresses } from '../hooks/useAddresses'
import { useDeleteAddress } from '../hooks/useAddresses'
import { formatDate, debounce } from '../utils/helpers'

const AddressList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    customer: '',
    address_type: '',
    city: '',
    state: '',
    postal_code: '',
    country: '',
    is_primary: '',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('-date_created')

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

  const { data, isLoading, error } = useAddresses(queryParams)
  const deleteAddressMutation = useDeleteAddress()

  const addresses = data?.data?.results || []
  const totalPages = Math.ceil((data?.data?.count || 0) / 20)

  const handleSearch = (e) => {
    debouncedSearch(e.target.value)
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const handleDelete = async (id, address) => {
    if (window.confirm(`Are you sure you want to delete this address? This action cannot be undone.`)) {
      try {
        await deleteAddressMutation.mutateAsync(id)
      } catch (error) {
        console.error('Delete failed:', error)
      }
    }
  }

  const clearFilters = () => {
    setFilters({
      customer: '',
      address_type: '',
      city: '',
      state: '',
      postal_code: '',
      country: '',
      is_primary: '',
    })
    setSearchTerm('')
    setCurrentPage(1)
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '') || searchTerm

  if (error) {
    return (
      <div className="card">
        <div className="card-body text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading addresses</h3>
          <p className="text-gray-500">There was an error loading the address data. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Addresses</h1>
          <p className="text-gray-600">Manage customer addresses</p>
        </div>
        <Link
          to="/addresses/new"
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Address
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
                placeholder="Search addresses by street, city, state..."
                className="form-input pl-10"
                onChange={handleSearch}
                defaultValue={searchTerm}
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="form-label">Customer</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by customer"
                  value={filters.customer}
                  onChange={(e) => handleFilterChange('customer', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Type</label>
                <select
                  className="form-input form-select"
                  value={filters.address_type}
                  onChange={(e) => handleFilterChange('address_type', e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="billing">Billing</option>
                  <option value="shipping">Shipping</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by city"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">State</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by state"
                  value={filters.state}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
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
              {isLoading ? 'Loading...' : `${data?.data?.count || 0} addresses found`}
            </h3>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select
                className="form-input form-select text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="-date_created">Newest first</option>
                <option value="date_created">Oldest first</option>
                <option value="city">City A-Z</option>
                <option value="-city">City Z-A</option>
                <option value="state">State A-Z</option>
                <option value="-state">State Z-A</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card-body p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner" />
            </div>
          ) : addresses.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {addresses.map((address) => (
                <div key={address.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                          <MapPin className="h-6 w-6 text-green-600" />
                        </div>
                      </div>

                      {/* Address Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-lg font-medium text-gray-900">
                            {address.customer_name || 'Unknown Customer'}
                          </h4>
                          {address.is_primary && (
                            <span className="badge badge-primary flex items-center space-x-1">
                              <Star className="h-3 w-3" />
                              <span>Primary</span>
                            </span>
                          )}
                          <span className="badge badge-gray">
                            {address.address_type}
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                          <p className="text-gray-900">{address.street_address}</p>
                          <p className="text-gray-600">
                            {address.city}, {address.state} {address.postal_code}
                          </p>
                          <p className="text-sm text-gray-500">{address.country}</p>
                        </div>

                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>Customer ID: {address.customer}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <span>Created {formatDate(address.date_created)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/customers/${address.customer}`}
                        className="btn btn-secondary btn-sm"
                        title="View customer"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/addresses/${address.id}/edit`}
                        className="btn btn-secondary btn-sm"
                        title="Edit address"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(address.id, address)}
                        className="btn btn-danger btn-sm"
                        title="Delete address"
                        disabled={deleteAddressMutation.isLoading}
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
              <MapPin className="h-12 w-12 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses found</h3>
              <p className="text-gray-500 mb-4">
                {hasActiveFilters 
                  ? 'Try adjusting your search criteria or clear the filters.'
                  : 'Get started by adding your first address.'
                }
              </p>
              {!hasActiveFilters && (
                <Link to="/addresses/new" className="btn btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Address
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

export default AddressList





