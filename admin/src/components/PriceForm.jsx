import React, { useState } from 'react';
import API from '../services/api';

const PriceForm = () => {
  const [formData, setFormData] = useState({
    city: '',
    currency: 'USD',
    price: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login first!');
        return;
      }

      console.log('Submitting price with token:', token); 
      
      const response = await API.post('/prices/create-price', formData);
      alert('Price submitted successfully!');
      setFormData({ city: '', currency: 'USD', price: '' });
    } catch (error) {
      console.error('Price submission error:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to submit price. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Submit Currency Price</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          type="text"
          placeholder="City (e.g., Delhi)"
          className="p-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          value={formData.city}
          onChange={(e) => setFormData({...formData, city: e.target.value})}
          required
          disabled={loading}
        />
        
        <select
          className="p-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          value={formData.currency}
          onChange={(e) => setFormData({...formData, currency: e.target.value})}
          disabled={loading}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="AED">AED</option>
        </select>
        
        <input
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Price (e.g., 83.50)"
          className="p-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          value={formData.price}
          onChange={(e) => setFormData({...formData, price: e.target.value})}
          required
          disabled={loading}
        />
        
        <button 
          type="submit"
          disabled={loading}
          className={`bg-green-600 text-white p-3 rounded-lg transition-colors ${
            loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700 cursor-pointer'
          }`}
        >
          {loading ? 'Submitting...' : 'Submit Price'}
        </button>
      </form>
    </div>
  );
};

export default PriceForm;