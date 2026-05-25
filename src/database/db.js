import * as SQLite from 'expo-sqlite';

let db;

export const getDatabase = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('stock.db');
    await initDatabase(db);
  }
  return db;
};

const initDatabase = async (database) => {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT,
      name TEXT NOT NULL,
      photo_uri TEXT,
      location_id INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (location_id) REFERENCES locations(id)
    );
  `);
};

// ─── LOCATIONS ────────────────────────────────────────────
export const getLocations = async () => {
  const database = await getDatabase();
  return await database.getAllAsync('SELECT * FROM locations ORDER BY name ASC');
};

export const getLocationsWithCount = async () => {
  const database = await getDatabase();
  return await database.getAllAsync(`
    SELECT l.*, COUNT(i.id) as item_count
    FROM locations l
    LEFT JOIN items i ON i.location_id = l.id
    GROUP BY l.id
    ORDER BY l.name ASC
  `);
};

export const addLocation = async (name, description) => {
  const database = await getDatabase();
  return await database.runAsync(
    'INSERT INTO locations (name, description) VALUES (?, ?)',
    [name, description || '']
  );
};

export const updateLocation = async (id, name, description) => {
  const database = await getDatabase();
  return await database.runAsync(
    'UPDATE locations SET name = ?, description = ? WHERE id = ?',
    [name, description || '', id]
  );
};

export const deleteLocation = async (id) => {
  const database = await getDatabase();
  await database.runAsync('UPDATE items SET location_id = NULL WHERE location_id = ?', [id]);
  return await database.runAsync('DELETE FROM locations WHERE id = ?', [id]);
};

// ─── ITEMS ────────────────────────────────────────────────
export const getItems = async (search = '', locationId = null) => {
  const database = await getDatabase();
  const like = `%${search}%`;
  const params = [like, like];
  let where = '(i.name LIKE ? OR i.code LIKE ?)';
  if (locationId !== null) {
    where += ' AND i.location_id = ?';
    params.push(locationId);
  }
  return await database.getAllAsync(`
    SELECT i.*, l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE ${where}
    ORDER BY i.name ASC
  `, params);
};

export const getItemById = async (id) => {
  const database = await getDatabase();
  return await database.getFirstAsync(`
    SELECT i.*, l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.id = ?
  `, [id]);
};

export const addItem = async (code, name, photoUri, locationId, notes) => {
  const database = await getDatabase();
  return await database.runAsync(
    'INSERT INTO items (code, name, photo_uri, location_id, notes) VALUES (?, ?, ?, ?, ?)',
    [code || '', name, photoUri || null, locationId || null, notes || '']
  );
};

export const updateItem = async (id, code, name, photoUri, locationId, notes) => {
  const database = await getDatabase();
  return await database.runAsync(
    'UPDATE items SET code = ?, name = ?, photo_uri = ?, location_id = ?, notes = ? WHERE id = ?',
    [code || '', name, photoUri || null, locationId || null, notes || '', id]
  );
};

export const deleteItem = async (id) => {
  const database = await getDatabase();
  return await database.runAsync('DELETE FROM items WHERE id = ?', [id]);
};
