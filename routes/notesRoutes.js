const { Router } = require("express");
const jwt = require('jsonwebtoken');
const { getAll, create, update, remove } = require("../controllers/notesController");
const { authenticateToken } = require("../middleware/authToken");


const router = Router();

router.get('/notes', authenticateToken  ,getAll);
router.post('/notes', authenticateToken ,create);
router.put('/notes/:id', authenticateToken, update);
router.delete('/notes/:id', authenticateToken, remove);

module.exports = router;