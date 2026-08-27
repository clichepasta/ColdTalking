require('dotenv').config();

const express = require('express');
const cors = require('cors');
const campaignsRouter = require('./routes/campaigns');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api/campaigns', campaignsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`ColdTalking server listening on port ${PORT}`);
});
