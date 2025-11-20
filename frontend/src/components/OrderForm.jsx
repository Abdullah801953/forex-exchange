import React, { useState, useEffect } from 'react';
import API from '../../../frontend/src/services/api.js';
import { getExchangeRate } from '../services/currencyApi.js';

const OrderForm = () => {
  const [lowestPrices, setLowestPrices] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [currentRate, setCurrentRate] = useState(null); 
  const [loadingRate, setLoadingRate] = useState(false);
  const [allCountries, setAllCountries] = useState([]); // ✅ All countries from API
  const [order, setOrder] = useState({
    city: '',
    currencyHave: 'INR',
    currencyWant: 'USD',
    forexAmount: '',
    inrAmount: 0,
    inrAmountMarket: 0 // ✅ Market rate se calculated amount
  });
  const [selectedPriceInfo, setSelectedPriceInfo] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false); 

  useEffect(() => {
    fetchLowestPrices();
    fetchAllCountries(); // ✅ All countries fetch karo
  }, []);

  // ✅ Jab currencyWant change ho toh naya rate fetch karo
  useEffect(() => {
    if (order.currencyWant && order.currencyWant !== 'INR') {
      fetchCurrentRate();
    }
  }, [order.currencyWant]);

  // ✅ All countries fetch karne ka function
  const fetchAllCountries = async () => {
    try {
      const rateData = await getExchangeRate('USD');
      if (rateData && rateData.rates) {
        // API se saari currencies nikal lo
        const countries = Object.keys(rateData.rates).sort();
        setAllCountries(countries);
        console.log('All countries loaded:', countries);
      }
    } catch (error) {
      console.error('Failed to fetch countries:', error);
      // Fallback countries
      const fallbackCountries = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR', 'CHF', 'CNY', 'AED', 'SGD'];
      setAllCountries(fallbackCountries);
    }
  };

  // ✅ Proper rate fetching function
  const fetchCurrentRate = async () => {
    try {
      setLoadingRate(true);
      console.log('Fetching rate for:', order.currencyWant);
      
      const rateData = await getExchangeRate(order.currencyWant);
      console.log('Rate data received:', rateData);
      
      if (rateData && rateData.rates) {
        // INR rate nikalne ke liye
        const inrRate = rateData.rates['INR'];
        console.log('INR Rate:', inrRate);
        setCurrentRate(inrRate);
        
        // ✅ Market rate se bhi amount calculate karo
        if (order.forexAmount) {
          const forexAmountNum = parseFloat(order.forexAmount);
          const marketINR = forexAmountNum * inrRate;
          setOrder(prev => ({ ...prev, inrAmountMarket: marketINR }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch current rate:', error);
      setCurrentRate(null);
    } finally {
      setLoadingRate(false);
    }
  };

  useEffect(() => {
    calculateINR();
  }, [order.forexAmount, order.city, order.currencyWant, currentRate]);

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
        inrAmount: 0,
        inrAmountMarket: 0
      });
      setSelectedPriceInfo(null);
      setCurrentRate(null);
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
    setCurrentRate(null);
  };

  const calculateINR = () => {
    if (!order.forexAmount || !order.city || !order.currencyWant) {
      setOrder(prev => ({ 
        ...prev, 
        inrAmount: 0,
        inrAmountMarket: 0 
      }));
      return;
    }

    const selectedPrice = lowestPrices.find(
      price => price.city === order.city && price.currency === order.currencyWant
    );

    const forexAmountNum = parseFloat(order.forexAmount);
    
    // ✅ Your rate se calculation (lowest price)
    let yourRateINR = 0;
    if (selectedPrice && order.forexAmount) {
      const rateNum = parseFloat(selectedPrice.lowest_price);
      yourRateINR = forexAmountNum * rateNum;
    }

    // ✅ Market rate se calculation
    let marketRateINR = 0;
    if (currentRate && order.forexAmount) {
      marketRateINR = forexAmountNum * currentRate;
    }

    setOrder(prev => ({ 
      ...prev, 
      inrAmount: yourRateINR,
      inrAmountMarket: marketRateINR
    }));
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
      inrAmount: Number(order.inrAmountMarket), // ✅ Market rate se amount use karo
      rate: selectedPrice ? selectedPrice.lowest_price : 0,
      marketRate: currentRate, // ✅ Market rate store karo
      city: order.city,
      currentMarketRate: currentRate
    };

    setCurrencies([...currencies, newCurrency]);

    setOrder(prev => ({
      ...prev,
      forexAmount: '',
      inrAmount: 0,
      inrAmountMarket: 0
    }));
  };

  // ✅ TOTAL AMOUNT MARKET RATE SE CALCULATE KARO
  const totalAmount = currencies.reduce((sum, curr) => sum + curr.inrAmount, 0);

  const availableCurrencies = selectedPriceInfo
    ? [...new Set(selectedPriceInfo.map(price => price.currency))]
    : [];

  const currentPriceInfo = lowestPrices.find(
    price => price.city === order.city && price.currency === order.currencyWant
  );

  // ✅ SAVINGS CALCULATION
  const calculateSavings = () => {
    if (!currentPriceInfo || !currentRate) return 0;
    
    const yourRate = parseFloat(currentPriceInfo.lowest_price);
    return currentRate - yourRate; // Positive means you're saving
  };

  const savings = calculateSavings();
  const savingsPercentage = currentRate ? ((savings / currentRate) * 100).toFixed(1) : 0;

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
            {/* ✅ ALL COUNTRIES SHOW KARO */}
            {allCountries.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ✅ UPDATED RATE INFO - CURRENT MARKET RATE */}
      {order.currencyWant && order.currencyWant !== 'INR' && (
        <div className="mb-4 p-3 bg-blue-50 border rounded">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-blue-800">Live Market Rate:</span>
            <div className="text-right">
              {loadingRate ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-blue-600">Loading rate...</span>
                </div>
              ) : currentRate ? (
                <span className="font-bold text-green-600">
                  1 {order.currencyWant} = ₹{currentRate.toFixed(2)}
                </span>
              ) : (
                <span className="text-red-500">Rate not available</span>
              )}
            </div>
          </div>
          {currentRate && (
            <div className="mt-2 text-xs text-gray-600">
              Real-time rate from ExchangeRate-API • Last updated: {new Date().toLocaleTimeString()}
            </div>
          )}
        </div>
      )}

      
      {/* AMOUNT - WITH BOTH CALCULATIONS */}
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
          <label className="block text-gray-700 mb-2">INR Amount (Market Rate)</label>
          <input
            className="w-full p-3 border rounded bg-green-50 font-bold text-green-700"
            value={order.inrAmountMarket ? `₹${order.inrAmountMarket.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : '₹0.00'}
            readOnly
          />
          {/* ✅ YOUR RATE SE CALCULATION (FOR COMPARISON) */}
          {order.inrAmount > 0 && (
            <div className="mt-1 text-xs text-gray-500">
              Your rate: ₹{order.inrAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={handleAddCurrency}
        disabled={!order.forexAmount || !order.inrAmountMarket || !order.city}
        className="w-full p-3 bg-blue-600 text-white rounded mb-6 disabled:bg-gray-400 hover:bg-blue-700 transition-colors"
      >
        ADD CURRENCY (Market Rate)
      </button>

      {/* ✅ UPDATED TABLE WITH MARKET RATE CALCULATION */}
      {currencies.length > 0 && (
        <div className="mb-6">
          <div className="bg-green-50 p-3 rounded-lg mb-3">
            <h3 className="font-semibold text-green-800 text-center">
              💰 All amounts calculated using current market rates
            </h3>
          </div>
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">City</th>
                <th className="border p-2">Currency</th>
                <th className="border p-2">Forex Amount</th>
                <th className="border p-2">Market Rate</th>
                <th className="border p-2">INR Amount</th>
              
                <th className="border p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {currencies.map((curr, idx) => {
                const savingsPerUnit = curr.marketRate - parseFloat(curr.rate);
                const totalSavings = savingsPerUnit * curr.forexAmount;
                
                return (
                  <tr key={idx} className="text-center">
                    <td className="border p-2">{curr.city}</td>
                    <td className="border p-2 font-semibold">{curr.product}</td>
                    <td className="border p-2">{curr.forexAmount.toLocaleString('en-IN')}</td>
                   
                    <td className="border p-2 text-blue-600 font-bold">
                      ₹{curr.marketRate?.toFixed(2) || 'N/A'}
                    </td>
                    <td className="border p-2 font-bold text-green-700">
                      ₹{curr.inrAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </td>
                   
                    <td className="border p-2">
                      <button
                        onClick={() => setCurrencies(currencies.filter((_, i) => i !== idx))}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TOTAL - MARKET RATE SE CALCULATED */}
      <div className="bg-green-100 p-4 rounded flex justify-between mb-6 border border-green-300">
        <div>
          <span className="font-semibold text-lg text-green-800">Total Amount (Market Rate)</span>
          <div className="text-sm text-green-600 mt-1">
            💰 Best rates applied automatically
          </div>
        </div>
        <span className="text-xl font-bold text-green-700">
          ₹{totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
        </span>
      </div>

      {/* BOOK ORDER BUTTON */}
      <button
        onClick={handleBookOrder}
        className="w-full bg-green-600 text-white p-3 rounded text-lg disabled:bg-gray-400 hover:bg-green-700 transition-colors font-bold text-xl py-4"
        disabled={currencies.length === 0}
      >
        BOOK THIS ORDER WITH BEST RATES →
      </button>
    </div>
  );
};

export default OrderForm;