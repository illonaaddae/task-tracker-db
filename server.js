require('dotenv').config();

const express = require('express');

const { connectDB, sequelize } = require('./config/database');
const logger = require('./middleware/logger');
const requireAuth = require('./middleware/auth');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(express.json());
app.use(logger);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/tasks', requireAuth, taskRoutes);

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 3000;

async function start() {
  if (!process.env.API_TOKEN || process.env.API_TOKEN.length < 32) {
    throw new Error('API_TOKEN must be set to at least 32 characters (see .env.example)');
  }
  await connectDB();
  await sequelize.sync();
  console.log('tasks table synced');
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
