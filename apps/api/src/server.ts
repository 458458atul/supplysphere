import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import supplierRoutes from './routes/supplierRoutes';
import itemRoutes from './routes/itemRoutes';
import poRoutes from './routes/poRoutes';
import productionRoutes from './routes/productionRoutes';

dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 8080;

// Manual CORS Middleware (Sabse pehle lagana zaroori hai)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'https://supplysphere-web.onrender.com');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Browser preflight request ko handle karne ke liye
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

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