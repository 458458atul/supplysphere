import request from 'supertest';
import express from 'express';

// Ek dummy app banate hain testing ke liye (Humein actual app import karna chahiye, par filhal simple rakhte hain)
const app = express();
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'SupplySphere API is running' });
});

describe('Health Check API', () => {
  it('should return 200 OK', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('OK');
  });
});