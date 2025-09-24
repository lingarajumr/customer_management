import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CustomerList from './pages/CustomerList'
import CustomerDetail from './pages/CustomerDetail'
import CustomerForm from './pages/CustomerForm'
import AddressList from './pages/AddressList'
import AddressForm from './pages/AddressForm'
import OrderList from './pages/OrderList'
import PaymentList from './pages/PaymentList'
import OrderForm from './pages/OrderForm'
import PaymentForm from './pages/PaymentForm'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<CustomerList />} />
        <Route path="/customers/new" element={<CustomerForm />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/customers/:id/edit" element={<CustomerForm />} />
        <Route path="/customers/:id/addresses/new" element={<AddressForm />} />
        <Route path="/addresses" element={<AddressList />} />
        <Route path="/addresses/new" element={<AddressForm />} />
        <Route path="/addresses/:id/edit" element={<AddressForm />} />
        <Route path="/orders" element={<OrderList />} />
        <Route path="/orders/new" element={<OrderForm />} />
        <Route path="/customers/:id/orders/new" element={<OrderForm />} />
        <Route path="/payments" element={<PaymentList />} />
        <Route path="/payments/new" element={<PaymentForm />} />
        <Route path="/customers/:id/payments/new" element={<PaymentForm />} />
      </Routes>
    </Layout>
  )
}

export default App


