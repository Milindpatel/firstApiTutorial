const express = require('express');
const mongoose = require('mongoose');
const Vehicle = require('./app/models/vehicle');

const pick = (body = {}) =>
  Object.fromEntries(Vehicle.fields.filter((k) => typeof body[k] === 'string').map((k) => [k, body[k]]));

// Case-insensitive exact match for ?color= / ?make= style filters.
const exact = (value) => new RegExp(`^${String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const router = express.Router();

  router.get('/', (req, res) => res.json({ message: 'Welcome to our API!' }));

  router
    .route('/vehicles')
    .get(async (req, res) => res.json(await Vehicle.find().sort({ make: 1, model: 1 })))
    .post(async (req, res) => {
      const vehicle = await Vehicle.create(pick(req.body));
      res.status(201).json({ message: 'Vehicle was successfully manufactured', vehicle });
    });

  router
    .route('/vehicle/:vehicle_id')
    .get(async (req, res) => {
      const vehicle = await Vehicle.findById(req.params.vehicle_id);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
      res.json(vehicle);
    })
    .put(async (req, res) => {
      const vehicle = await Vehicle.findById(req.params.vehicle_id);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
      vehicle.set(pick(req.body));
      await vehicle.save();
      res.json(vehicle);
    })
    .delete(async (req, res) => {
      const vehicle = await Vehicle.findByIdAndDelete(req.params.vehicle_id);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
      res.status(204).end();
    });

  router.get('/vehicle/color/:color', async (req, res) => res.json(await Vehicle.find({ color: exact(req.params.color) })));
  router.get('/vehicle/make/:make', async (req, res) => res.json(await Vehicle.find({ make: exact(req.params.make) })));

  app.use('/api', router);
  app.use((req, res) => res.status(404).json({ message: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof mongoose.Error.CastError) return res.status(404).json({ message: 'Vehicle not found' });
    if (err instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  });

  return app;
}

module.exports = { createApp };
