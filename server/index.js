const express      = require('express');
const cors         = require('cors');
const path         = require('path');
require('dotenv').config();

const connectDB      = require('./config/db');
const errorHandler   = require('./middleware/errorHandler');
const { swaggerUi, swaggerSpec } = require('./swagger');

// ── Route imports ─────────────────────────────────────────────
const authRoutes        = require('./routes/auth');
const unitRoutes        = require('./routes/units');
const categoryRoutes    = require('./routes/categories');
const productRoutes     = require('./routes/products');
const grnRoutes         = require('./routes/grns');
const stockIssueRoutes  = require('./routes/stockIssues');

// ── Connect to MongoDB ────────────────────────────────────────
connectDB();

const app = express();

// ── Global Middleware ─────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173', // Vite default port
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Serve uploaded images as static files
// e.g. http://localhost:5000/uploads/products/abc.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/units',        unitRoutes);
app.use('/api/categories',   categoryRoutes);
app.use('/api/products',     productRoutes);
app.use('/api/grns',         grnRoutes);
app.use('/api/stock-issues', stockIssueRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Stockflow API is running.' });
});

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
});

// ── Global error handler (must be last) ───────────────────────
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});
