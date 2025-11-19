import React, { useState, useEffect } from 'react';
import API from '../../../frontend/src/services/api.js';

const OrderForm = () => {
  const [lowestPrices, setLowestPrices] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [order, setOrder] = useState({
    city: '',
    currencyHave: 'INR',
    currencyWant: 'USD',
    forexAmount: '',
    inrAmount: 0
  });
  const [selectedPriceInfo, setSelectedPriceInfo] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false); 

  useEffect(() => {
    fetchLowestPrices();
  }, []);

  useEffect(() => {
    calculateINR();
  }, [order.forexAmount, order.city, order.currencyWant]);

  const fetchLowestPrices = async () => {
    try {
      const { data } = await API.get('/prices/get-lowest-price');
      setLowestPrices(data);
    } catch (error) {
      console.error('Failed to fetch prices');
    }
  };

  
  const handleBookOrder = () => {
    if (currencies.length === 0) {
      alert('Please add at least one currency to order');
      return;
    }

    
    setShowSuccess(true);
    
    
    setTimeout(() => {
      setShowSuccess(false);
      setCurrencies([]);
      setOrder({
        city: '',
        currencyHave: 'INR',
        currencyWant: 'USD',
        forexAmount: '',
        inrAmount: 0
      });
      setSelectedPriceInfo(null);
    }, 3000);
  };

  const handleCityChange = (city) => {
    setOrder(prev => ({ ...prev, city }));

    if (city) {
      const availableCurrencies = lowestPrices.filter(price => price.city === city);
      setSelectedPriceInfo(availableCurrencies.length > 0 ? availableCurrencies : null);
    } else {
      setSelectedPriceInfo(null);
    }
  };

  const handleCurrencyChange = (currencyWant) => {
    setOrder(prev => ({ ...prev, currencyWant }));
  };

  const calculateINR = () => {
    if (!order.forexAmount || !order.city || !order.currencyWant) {
      setOrder(prev => ({ ...prev, inrAmount: 0 }));
      return;
    }

    const selectedPrice = lowestPrices.find(
      price => price.city === order.city && price.currency === order.currencyWant
    );

    if (selectedPrice && order.forexAmount) {
      const forexAmountNum = parseFloat(order.forexAmount);
      const rateNum = parseFloat(selectedPrice.lowest_price);
      
      console.log('Calculation:', forexAmountNum, '*', rateNum, '=', forexAmountNum * rateNum);
      
      const inr = forexAmountNum * rateNum;
      setOrder(prev => ({ ...prev, inrAmount: inr }));
    } else {
      setOrder(prev => ({ ...prev, inrAmount: 0 }));
    }
  };

  const handleForexAmountChange = (forexAmount) => {
    setOrder(prev => ({ ...prev, forexAmount }));
  };

  const handleAddCurrency = () => {
    if (!order.forexAmount || !order.inrAmount || !order.city) {
      return alert('Please fill all fields and select city');
    }

    const selectedPrice = lowestPrices.find(
      price => price.city === order.city && price.currency === order.currencyWant
    );

    const newCurrency = {
      product: order.currencyWant,
      forexAmount: Number(order.forexAmount),
      inrAmount: Number(order.inrAmount),
      rate: selectedPrice ? selectedPrice.lowest_price : 0,
      city: order.city
    };

    setCurrencies([...currencies, newCurrency]);

    setOrder(prev => ({
      ...prev,
      forexAmount: '',
      inrAmount: 0
    }));
  };

  const totalAmount = currencies.reduce((sum, curr) => sum + curr.inrAmount, 0);

  const availableCurrencies = selectedPriceInfo
    ? [...new Set(selectedPriceInfo.map(price => price.currency))]
    : [];

  const currentPriceInfo = lowestPrices.find(
    price => price.city === order.city && price.currency === order.currencyWant
  );

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
      
      {/* ✅ SUCCESS MESSAGE WITH CELEBRATION */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl text-center shadow-2xl transform animate-bounce">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-green-600 mb-4">Order Successful!</h2>
            <p className="text-lg text-gray-700 mb-2">Your forex order has been booked successfully!</p>
            <p className="text-gray-600">Total Amount: <span className="font-bold text-green-600">₹{totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span></p>
            <p className="text-sm text-gray-500 mt-4">This message will close automatically...</p>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold mb-6">Buy Forex Cards & Currency</h2>

      {/* CITY */}
      <div className="mb-4">
        <label className="block text-gray-700 mb-2">Select City</label>
        <select
          className="w-full p-3 border rounded-lg"
          value={order.city}
          onChange={(e) => handleCityChange(e.target.value)}
        >
          <option value="">Select City</option>
          {[...new Set(lowestPrices.map(price => price.city))].map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>

        {selectedPriceInfo && (
          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Available Lowest Prices in {order.city}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {selectedPriceInfo.map((price, index) => (
                <div key={index} className="bg-white p-2 border rounded text-center">
                  <span className="font-semibold">{price.currency}</span>
                  <div className="text-green-600 font-bold">₹{price.lowest_price}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CURRENCY SELECT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-gray-700 mb-2">Currency You Have</label>
          <input className="w-full p-3 border rounded bg-gray-100" value="INR" readOnly />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Currency You Want</label>
          <select
            className="w-full p-3 border rounded"
            value={order.currencyWant}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            disabled={!order.city}
          >
            <option value="">Select Currency</option>
            {availableCurrencies.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* RATE INFO */}
      {currentPriceInfo && (
        <div className="mb-4 p-3 bg-green-50 border rounded">
          <div className="flex justify-between">
            <span className="font-semibold">Current Rate:</span>
            <span className="font-bold text-green-600">
              1 {order.currencyWant} = ₹{currentPriceInfo.lowest_price}
            </span>
          </div>
        </div>
      )}

      {/* AMOUNT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-gray-700 mb-2">Forex Amount ({order.currencyWant})</label>
          <input
            type="number"
            className="w-full p-3 border rounded"
            value={order.forexAmount}
            onChange={(e) => handleForexAmountChange(e.target.value)}
            placeholder="Enter amount"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">INR Amount</label>
          <input
            className="w-full p-3 border rounded bg-gray-100 font-bold"
            value={order.inrAmount ? `₹${order.inrAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : ''}
            readOnly
          />
        </div>
      </div>

      <button
        onClick={handleAddCurrency}
        disabled={!order.forexAmount || !order.inrAmount || !order.city}
        className="w-full p-3 bg-blue-600 text-white rounded mb-6 disabled:bg-gray-400"
      >
        ADD CURRENCY
      </button>

      {/* TABLE */}
      {currencies.length > 0 && (
        <table className="w-full border mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">City</th>
              <th className="border p-2">Currency</th>
              <th className="border p-2">Forex Amount</th>
              <th className="border p-2">Rate</th>
              <th className="border p-2">INR Amount</th>
              <th className="border p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {currencies.map((curr, idx) => (
              <tr key={idx}>
                <td className="border p-2">{curr.city}</td>
                <td className="border p-2">{curr.product}</td>
                <td className="border p-2">{curr.forexAmount.toLocaleString('en-IN')}</td>
                <td className="border p-2">₹{curr.rate}</td>
                <td className="border p-2 font-bold">
                  ₹{curr.inrAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </td>
                <td className="border p-2">
                  <button
                    onClick={() => setCurrencies(currencies.filter((_, i) => i !== idx))}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* TOTAL */}
      <div className="bg-gray-100 p-4 rounded flex justify-between mb-6">
        <span className="font-semibold text-lg">Total Amount</span>
        <span className="text-xl font-bold text-green-600">
          ₹{totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
        </span>
      </div>

      {/* ✅ UPDATED BOOK ORDER BUTTON */}
      <button
        onClick={handleBookOrder}
        className="w-full bg-green-600 text-white p-3 rounded text-lg disabled:bg-gray-400 hover:bg-green-700 transition-colors font-bold text-xl py-4"
        disabled={currencies.length === 0}
      >
        BOOK THIS ORDER →
      </button>
    </div>
  );
};

export default OrderForm;