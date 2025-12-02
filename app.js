require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDB = require('./App/config/dbCon');
const routes = require('./App/routes'); // your main API router
const session = require('express-session');
const flash = require('connect-flash');

const app = express();

const { swaggerUi, swaggerSpec } = require("./App/config/swagger");

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// ===== Middleware =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (CSS, JS, Images)

app.use(express.static(path.join(__dirname, 'App', 'public')));

// ===== Database =====
connectDB();
require('./App/cron/reminderCron');

// ===== EJS Engine =====
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'App', 'views'));

const cookieParser = require('cookie-parser');
app.use(cookieParser());
// ===== Flash Messages =====
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'placerly_secret',
    resave: false,
    saveUninitialized: true
  })
);
app.use(flash());

// Flash message middleware for all pages
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  next();
});

// ===== Routes =====
// API routes (unchanged)
app.use('/api', routes);

// ===== FRONTEND ROUTES =====

// Landing Page — should be FIRST (so '/' works before redirect)
app.use('/', require('./App/routes/frontend/frontend.routes'));
app.use('/', require('./App/routes/frontend/blogs.routes'));
app.use('/', require('./App/routes/frontend/faqs.routes'));
app.use('/', require('./App/routes/frontend/support.routes'));
// app.use('/', require('./App/routes/frontend/cms.routes'));



// Other pages
app.use('/', require('./App/routes/frontend/subscription.routes'));
app.use('/', require('./App/routes/frontend/auth.routes'));
app.use('/', require('./App/routes/frontend/dashboard.routes'));
app.use('/', require('./App/routes/frontend/admin.routes'));

// ===== Global Error Handler =====
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Something went wrong' });
});

// ===== Start Server =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
