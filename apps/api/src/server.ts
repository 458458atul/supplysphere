import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import supplierRoutes from './routes/supplierRoutes';
import itemRoutes from './routes/itemRoutes';
import poRoutes from './routes/poRoutes'; // Naya import
import productionRoutes from './routes/productionRoutes';

dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 8080;

import cors from 'cors';
// ... baaki imports

const app = express();

// CORS ko update karein
app.use(cors({
  origin: 'https://supplysphere-web.onrender.com', // Aapka frontend ka URL
  credentials: true
}));
app.use(express.json());
app.use('/api/work-orders', productionRoutes); 

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/purchase-orders', poRoutes); // Naya route

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'SupplySphere API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
});