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

// CORS Setup - Allow Frontend on Render & Localhost
app.use(cors({
  origin: [
    'https://supplysphere-web.onrender.com', 
    'http://localhost:3000', 
    'http://localhost:3001'
  ],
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

// Global Error Handler (Taaki stack trace expose na ho)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
});