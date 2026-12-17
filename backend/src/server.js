const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const app = require('./app');
const connectDatabase = require('./config/db');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase(process.env.MONGODB_URI);
    app.listen(port, () => {
      console.log(`CloudDesk API is listening on port ${port}.`);
    });
  } catch (error) {
    console.error('Unable to start CloudDesk because the database connection failed.');
    process.exit(1);
  }
}

startServer();
