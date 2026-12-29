import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header/Header'
import { Home } from './pages/Home/Home'
import { Checkout } from './pages/Checkout/Checkout'

function App() {
  const [quantity, setQuantity] = useState(1)

  return (
    <BrowserRouter>
      <Header cartCount={quantity} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/checkout"
          element={<Checkout quantity={quantity} onQuantityChange={setQuantity} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App