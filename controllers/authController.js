const { response } = require("express");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { parseRefreshExpiryToMs } = require("../helpers/refreshExp");
const sqlite3 = require('sqlite3').verbose();

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;
const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES_IN || '40m';
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

const db = new sqlite3.Database('./db.sqlite');

// generate tokens
function generateAccessToken(payload) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}
function generateRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
}

// Init DB tables if not exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    password TEXT
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS refresh_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    token TEXT,
    expires_at INTEGER
  );`);

});

const login = async(req, res = response) => {
    const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username y password requeridos' });

  db.get(`SELECT * FROM users WHERE username = ?`, [username], async (err, user) => {
    if (err) return res.status(500).json({ message: 'Error DB' });
    if (!user) return res.status(401).json({ message: 'Credenciales inválidas' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Credenciales inválidas' });

    const payload = { userId: user.id, username: user.username };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Guardar refresh token en DB con expiración en epoch ms
    const expiresAt = Date.now() + parseRefreshExpiryToMs(REFRESH_EXPIRES);
    const refreshId = uuidv4();
    db.run(`INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)`,
      [refreshId, user.id, refreshToken, expiresAt], (err2) => {
        if (err2) console.error('Error guardando refresh token:', err2);
        res.json({ accessToken, refreshToken });
      });
  });
}

const register = async(req, res = response) => { 
   const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username y password requeridos' });
  try {
    const hashed = await bcrypt.hash(password, 10);
    const id = uuidv4();
    db.run(`INSERT INTO users (id, username, password) VALUES (?, ?, ?)`, [id, username, hashed], function (err) {
      if (err) {
        return res.status(400).json({ message: 'Usuario ya existe' });
      }
      res.status(201).json({ id, username });
    });
  } catch (e) {
    res.status(500).json({ message: 'Error interno' });
  }
}

const refresh = async (req, res = response) => {
      const { refreshToken } = req.body;
  if (!refreshToken)
    return res.status(400).json({ message: "refreshToken requerido" });

  // verificar que el refresh token esté en DB
  db.get(
    `SELECT * FROM refresh_tokens WHERE token = ?`,
    [refreshToken],
    (err, row) => {
      if (err) return res.status(500).json({ message: "Error DB" });
      if (!row)
        return res.status(403).json({ message: "Refresh token inválido" });
      if (row.expires_at < Date.now()) {
        // token expirado -> eliminarlo
        db.run(`DELETE FROM refresh_tokens WHERE id = ?`, [row.id]);
        return res.status(403).json({ message: "Refresh token expirado" });
      }

      jwt.verify(refreshToken, REFRESH_SECRET, (err2, payload) => {
        if (err2)
          return res.status(403).json({ message: "Refresh token inválido" });

        const newAccess = generateAccessToken({
          userId: payload.userId,
          username: payload.username,
        });
        // opcional: generar nuevo refresh token (rotación). Aquí retornamos mismo refresh token por simplicidad.
        res.json({ accessToken: newAccess });
      });
    }
  );
}

const logout = async (req, res = response) => { 
    const { refreshToken } = req.body;
  if (!refreshToken)
    return res.status(400).json({ message: "refreshToken requerido" });
  db.run(
    `DELETE FROM refresh_tokens WHERE token = ?`,
    [refreshToken],
    function (err) {
      if (err) return res.status(500).json({ message: "Error DB" });
      res.json({ message: "Sesión cerrada" });
    }
  );
}

module.exports = { 
    register,
    login,
    refresh,
    logout
}