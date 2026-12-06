require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  const startServer = async () => {
    try {
      await connectDB();
      app.listen(PORT, () => {
        console.log(`Sahulat Backend running on port ${PORT}`);
      });
    } catch (error) {
      console.error(`Failed to start Sahulat Backend: ${error.message}`);
      process.exitCode = 1;
    }
  };

  startServer();
}

module.exports = app;
