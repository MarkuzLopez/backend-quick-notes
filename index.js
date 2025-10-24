require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');


const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());

app.use(bodyParser.json());

/* -------------------------
   AUTH endpoints
   /auth/register (optional)
   /auth/login
   /auth/refresh
   /auth/logout
   -------------------------*/
app.use('/auth', require("./routes/authRoutes"));
/* -------------------------
   NOTES endpoints (protegidos)
   GET /notes
   POST /notes
   PUT /notes/:id
   DELETE /notes/:id
   -------------------------*/
app.use('', require('./routes/notesRoutes'));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

