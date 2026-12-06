const mongoose = require('mongoose');

const cache =
  global.mongooseCache ||
  (global.mongooseCache = {
    connection: null,
    promise: null,
    mongoServer: null,
  });

const connectDB = async () => {
  if (cache.connection?.connection.readyState === 1) {
    return cache.connection;
  }

  if (cache.connection) {
    cache.connection = null;
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = (async () => {
      let uri = process.env.MONGODB_URI;

      if (process.env.NODE_ENV === 'production') {
        if (!uri) {
          throw new Error('MONGODB_URI must be configured in production.');
        }
      } else {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        if (!cache.mongoServer) {
          cache.mongoServer = await MongoMemoryServer.create();
        }
        uri = cache.mongoServer.getUri();
      }

      return mongoose.connect(uri);
    })();
  }

  try {
    cache.connection = await cache.promise;
    return cache.connection;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
};

module.exports = connectDB;