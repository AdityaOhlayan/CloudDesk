const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required.');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');
}

module.exports = connectDatabase;
