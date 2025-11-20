// Free ExchangeRate-API - Working perfectly!
const BASE_URL = 'https://api.exchangerate-api.com/v4/latest';

export const getExchangeRate = async (baseCurrency = 'USD') => {
  try {
    console.log(`Fetching rates for: ${baseCurrency}`);
    
    const response = await fetch(`${BASE_URL}/${baseCurrency}`);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API Success - Rates received');
    
    return {
      rates: data.rates,
      lastUpdated: data.time_last_updated,
      date: data.date
    };
    
  } catch (error) {
    console.error('API Error:', error);
    
    // Fallback rates agar API fail ho
    const fallbackRates = {
      'USD': 1, 'INR': 88.56, 'EUR': 0.866, 'GBP': 0.764, 
      'JPY': 156.63, 'CAD': 1.4, 'AUD': 1.54, 'CHF': 0.804, 
      'CNY': 7.11, 'AED': 3.67, 'SGD': 1.31
    };
    
    console.log('Using fallback rates');
    return {
      rates: fallbackRates,
      lastUpdated: Math.floor(Date.now() / 1000),
      date: new Date().toISOString().split('T')[0]
    };
  }
};