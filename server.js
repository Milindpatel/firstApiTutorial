const mongoose = require('mongoose');
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;
const dbUrl = process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/codealong';

mongoose
  .connect(dbUrl)
  .then(() => createApp().listen(port, () => console.log(`Server listening on port ${port}`)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
