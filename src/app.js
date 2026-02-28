const express = require("express");
const cors = require("cors");

const app = express();

// 1. Enable CORS
app.use(cors());

// 2. The "Full+" Fix: Smart Body Parsing
// This skips Express's body parser ONLY for the GraphQL endpoint,
// allowing Apollo Server to read the data stream without crashing.
app.use((req, res, next) => {
  if (req.originalUrl === '/graphql') {
    return next(); // Skip express.json() for GraphQL
  }
  // Parse JSON for any other REST routes you might have
  return express.json()(req, res, next); 
});

// Export the Express app so server.js can use it
module.exports = app;