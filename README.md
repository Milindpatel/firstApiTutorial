# First API Tutorial – Vehicles

A small REST API for vehicles built while learning Express and MongoDB.

![CI](https://github.com/Milindpatel/firstApiTutorial/actions/workflows/ci.yml/badge.svg)

## Endpoints (prefix `/api`)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Welcome message |
| GET | `/vehicles` | List vehicles |
| POST | `/vehicles` | Create `{ make, model, color }` (make and model required) |
| GET / PUT / DELETE | `/vehicle/:id` | Read, update or delete one vehicle |
| GET | `/vehicle/color/:color` | Vehicles of a color (case-insensitive) |
| GET | `/vehicle/make/:make` | Vehicles of a make (case-insensitive) |

## Running

Requires Node.js 20+ and MongoDB.

```bash
npm install
npm start          # http://localhost:3000/api
npm test
```

Set `DATABASE_URL` and `PORT` to override the defaults (`mongodb://127.0.0.1:27017/codealong`, `3000`).
