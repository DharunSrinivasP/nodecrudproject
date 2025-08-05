// imports
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.urlencoded({extended:false})); // for parsing JSON bodies
app.use(express.json()); 
app.use(session({
    secret : 'My secret',
    saveUninitialized:true,
    resave:false,
}));

app.use((req,res,next) => {
    res.locals.message= req.session.message;
    delete req.session.message;
    next();
});

app.use(express.static("uploads"));

// set template engine
app.set('view engine','ejs');

// DATABASE CONNECTION
mongoose.connect(process.env.DB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on("error", (error) => console.log("DB Error:", error));
db.once("open", () => console.log("✅ Connected to the database"));

// Routes
// app.get('/', (req, res) => {
//   res.send("Hello World!");
// });
app.use("",require('./routes/route'))
app.use('/api/users', require('./routes/route'));
// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server started at http://localhost:${PORT}`);
});
