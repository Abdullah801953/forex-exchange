import { mainDB, lowestPriceDB } from '../config/database.js';

const submitPrice = async (req, res) => {
  try {
    const { city, currency, price } = req.body;
    const userId = req.userId; 
    
    console.log('🔵 Price submission - User ID:', userId); 
    
    
    if (!city || !currency || !price) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    if (isNaN(price) || parseFloat(price) <= 0) {
      return res.status(400).json({ message: 'Price must be a valid positive number' });
    }

   
    const [result] = await mainDB.promise().query(
      'INSERT INTO price_submissions (user_id, city, currency, price) VALUES (?, ?, ?, ?)',
      [userId, city, currency, parseFloat(price)]
    );
    
    console.log('✅ Price submitted successfully by user:', userId);
    
    res.status(201).json({ 
      message: 'Price submitted successfully',
      id: result.insertId 
    });
  } catch (error) {
    console.error('❌ Price submission error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getLowestPrices = async (req, res) => {
  try {
    const [prices] = await lowestPriceDB.promise().query(
      'SELECT * FROM lowest_prices ORDER BY city, currency'
    );
    
    res.json(prices);
  } catch (error) {
    console.error('Get lowest prices error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export { submitPrice, getLowestPrices };