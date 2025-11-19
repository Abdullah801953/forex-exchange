import { mainDB, lowestPriceDB } from '../config/database.js';
import cron from 'node-cron';

const updateLowestPrices = async () => {
  try {
    console.log('🔄 Updating lowest prices...');
    
    
    const [combinations] = await mainDB.promise().query(`
      SELECT DISTINCT city, currency 
      FROM price_submissions 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)
    `);
    
    console.log(`📊 Found ${combinations.length} city-currency combinations`);
    
    let updatedCount = 0;
    
    for (const combo of combinations) {
      
      const [prices] = await mainDB.promise().query(`
        SELECT MIN(price) as lowest_price 
        FROM price_submissions 
        WHERE city = ? AND currency = ? 
        AND created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)
      `, [combo.city, combo.currency]);
      
      if (prices[0].lowest_price) {
        try {
          
          const [result] = await lowestPriceDB.promise().query(`
            INSERT INTO lowest_prices (city, currency, lowest_price) 
            VALUES (?, ?, ?) 
            ON DUPLICATE KEY UPDATE 
            lowest_price = VALUES(lowest_price), 
            last_updated = CURRENT_TIMESTAMP
          `, [combo.city, combo.currency, prices[0].lowest_price]);
          
          if (result.affectedRows > 0) {
            if (result.insertId) {
              console.log(`✅ INSERTED: ${combo.city} - ${combo.currency}: ${prices[0].lowest_price}`);
            } else {
              console.log(`🔄 UPDATED: ${combo.city} - ${combo.currency}: ${prices[0].lowest_price}`);
            }
            updatedCount++;
          }
        } catch (error) {
          console.error(`❌ Error updating ${combo.city}-${combo.currency}:`, error.message);
        }
      }
    }
    
    console.log(`🎉 Lowest prices update completed. ${updatedCount} records processed.`);
    
  } catch (error) {
    console.error('❌ Error updating lowest prices:', error);
  }
};


cron.schedule('*/5 * * * * *', updateLowestPrices);


const manualUpdate = async () => {
  console.log('🚀 Manual update triggered...');
  await updateLowestPrices();
};

export { updateLowestPrices, manualUpdate };