const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./src/config/db');
const seedData = require('./src/utils/seedData');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./src/config/swagger');

dotenv.config();

connectDB().then(() => {
  seedData();
});

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/polls', require('./src/routes/polls'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
