require('dotenv').config();
const app = require('./app');
const connectMongo = require('./db/connectMongo');

const PORT = process.env.PORT || 5000;

connectMongo(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API listening on port ${PORT}`)))
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
