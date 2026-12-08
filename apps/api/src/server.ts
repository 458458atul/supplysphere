import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import supplierRoutes from './routes/supplierRoutes';
import itemRoutes from './routes/itemRoutes';
import poRoutes from './routes/poRoutes';
import productionRoutes from './routes/productionRoutes';

dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 8080;

// Local CORS Setup
app.use(cors({
  origin: true, // Ye local aur production dono par kaam karega
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/purchase-orders', poRoutes);
app.use('/api/work-orders', productionRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'SupplySphere API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
});