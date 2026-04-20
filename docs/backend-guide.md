# Adding a New API Module

This guide shows how to add a new API module from scratch. Use the `notes` module as your reference example.

## Step 1: Create the Folder

```bash
mkdir backend/src/modules/notes
```

## Step 2: Create the Service (`notes.service.js`)

All database queries go here. Use the `pool` from `config/db.js`.

```js
// backend/src/modules/notes/notes.service.js
const pool = require('../../config/db');
const { logAudit } = require('../../middleware/auditLogger');

const getAllNotes = async () => {
  const result = await pool.query('SELECT * FROM notes ORDER BY created_at DESC');
  return result.rows;
};

const createNote = async ({ title, content }, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      'INSERT INTO notes (title, content, created_by) VALUES ($1, $2, $3) RETURNING *',
      [title, content, userId]
    );
    await client.query('COMMIT');
    await logAudit({
      entityType: 'notes',
      entityId: result.rows[0].note_id,
      actionType: 'CREATE',
      performedBy: userId,
      description: `Note "${title}" created`,
    });
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getAllNotes, createNote };
```

## Step 3: Create the Controller (`notes.controller.js`)

Handles HTTP request/response. Calls the service.

```js
// backend/src/modules/notes/notes.controller.js
const notesService = require('./notes.service');

const getAllNotes = async (req, res, next) => {
  try {
    const notes = await notesService.getAllNotes();
    res.json(notes);
  } catch (err) { next(err); }
};

const createNote = async (req, res, next) => {
  try {
    const note = await notesService.createNote(req.body, req.user.userId);
    res.status(201).json(note);
  } catch (err) { next(err); }
};

module.exports = { getAllNotes, createNote };
```

## Step 4: Create the Routes (`notes.routes.js`)

Define Express routes. Apply authentication and authorization middleware.

```js
// backend/src/modules/notes/notes.routes.js
const express = require('express');
const router = express.Router();
const controller = require('./notes.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

router.use(authenticate);

router.get('/', authorize(['Admin', 'Operations']), controller.getAllNotes);
router.post('/', authorize(['Admin', 'Operations']), controller.createNote);

module.exports = router;
```

## Step 5: Register in `app.js`

Add this line to `backend/src/app.js`:

```js
app.use('/api/notes', require('./modules/notes/notes.routes'));
```

## Step 6: Add DB Table to `db.txt`

```sql
CREATE TABLE notes (
  note_id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  content TEXT,
  created_by INT REFERENCES users(user_id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

Run this SQL in the Supabase SQL Editor.

## Step 7: Test with curl or Postman

```bash
# Get JWT
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lwms.com","password":"Admin@123"}'

# Use the token
curl http://localhost:5000/api/notes \
  -H "Authorization: Bearer <your_token>"
```

## Rules to Follow

- Every mutation (POST/PUT/DELETE) **must** call `logAudit()` 
- Use `pool.connect()` + `BEGIN/COMMIT/ROLLBACK` for multi-step operations
- Never put business logic in routes — only in services
- Return consistent JSON errors: `{ error: "message", code: 404 }`
