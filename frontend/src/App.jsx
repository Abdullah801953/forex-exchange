import React from 'react'
import './App.css'
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import OrderForm from './components/OrderForm'
const App = () => {
  return (
    <div>
      <Router>
        <Routes>
          <Route path='/' element={<OrderForm/>}/>
        </Routes>
      </Router>
    </div>
  )
}

export default App