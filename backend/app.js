import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv'

dotenv.config();

const app = express();

import authRoutes from './routes/auth.js';
import priceRoutes from './routes/prices.js';

import './services/lowestPriceService.js';


app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/prices', priceRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});