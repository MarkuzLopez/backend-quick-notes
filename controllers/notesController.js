const { response } = require("express");
const { v4: uuidv4 } = require("uuid");
const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./db.sqlite");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT,
    content TEXT,
    photo_url TEXT,
    created_at TEXT,
    updated_at TEXT
  );`);
});

const getAll = async (req, res = response) => {
  const userId = req.user.userId;
  db.all(
    `SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC`,
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Error DB" });
      res.json(rows);
    }
  );
};

const create = async (req, res = response) => {
  const userId = req.user.userId;
  const { title, content, photo_url } = req.body;
  const id = uuidv4();
  const createdAt = new Date().toISOString();
  db.run(
    `INSERT INTO notes (id, user_id, title, content, photo_url, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, userId, title || "", content || "", photo_url || null, createdAt],
    function (err) {
      if (err) return res.status(500).json({ message: "Error DB" });
      db.get(`SELECT * FROM notes WHERE id = ?`, [id], (e, row) => {
        if (e) return res.status(500).json({ message: "Error DB" });
        res.status(201).json(row);
      });
    }
  );
};

const update = async (req, res = response) => {
  const userId = req.user.userId;
  const { id } = req.params;
  const { title, content, photo_url } = req.body;
  const updatedAt = new Date().toISOString();

  // asegura que la nota pertenezca al usuario
  db.get(`SELECT * FROM notes WHERE id = ?`, [id], (err, note) => {
    if (err) return res.status(500).json({ message: "Error DB" });
    if (!note) return res.status(404).json({ message: "Nota no encontrada" });
    if (note.user_id !== userId)
      return res.status(403).json({ message: "No autorizado" });

    db.run(
      `UPDATE notes SET title = ?, content = ?, photo_url = ?, updated_at = ? WHERE id = ?`,
      [
        title ?? note.title,
        content ?? note.content,
        photo_url ?? note.photo_url,
        updatedAt,
        id,
      ],
      function (e) {
        if (e) return res.status(500).json({ message: "Error DB" });
        db.get(`SELECT * FROM notes WHERE id = ?`, [id], (ee, row) => {
          if (ee) return res.status(500).json({ message: "Error DB" });
          res.json(row);
        });
      }
    );
  });
};

const remove = async (req, res = response) => {
  const userId = req.user.userId;
  const { id } = req.params;

  db.get(`SELECT * FROM notes WHERE id = ?`, [id], (err, note) => {
    if (err) return res.status(500).json({ message: "Error DB" });
    if (!note) return res.status(404).json({ message: "Nota no encontrada" });
    if (note.user_id !== userId)
      return res.status(403).json({ message: "No autorizado" });

    db.run(`DELETE FROM notes WHERE id = ?`, [id], function (e) {
      if (e) return res.status(500).json({ message: "Error DB" });
      res.json({ message: "Nota eliminada" });
    });
  });
};

module.exports = {
  getAll,
  create,
  update,
  remove,
};
