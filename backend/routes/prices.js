import express from 'express'
import { submitPrice, getLowestPrices } from '../controllers/priceController.js' 
import authMiddleware from '../middleware/authMiddleware.js'; 

const priceRoutes = express.Router()

priceRoutes.post('/create-price', authMiddleware, submitPrice);
priceRoutes.get('/get-lowest-price', getLowestPrices);

export default priceRoutes;