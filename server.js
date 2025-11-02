require("dotenv").config();

const express = require("express");
const app = express();
const Path = require("path");
const cors = require("cors");
const corsOptions = require("./config/corsOptions");
const { logger } = require("./middleware/logEvents");
const errorHandler = require("./middleware/errorHandler");
const verifyJWT = require("./middleware/verifyJWT.js");
const cookieParser = require("cookie-parser");
const credentials = require("./middleware/credentials.js");
const mongoose = require("mongoose");
const connectDB = require("./config/dbConn");

// Connect to MongoDB
connectDB();

// custom middleware logger
app.use(logger);
app.use(credentials);

app.use(cors(corsOptions)); // Allow all origins

// Built-in middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// middleware for cookies
app.use(cookieParser());

app.use("/", express.static(Path.join(__dirname, "./public")));

// Define a port
const PORT = process.env.PORT || 3500;
// // testing
// console.log(process.env);

// routes
app.use("/", require("./routes/root.js"));
app.use("/register", require("./routes/register"));
app.use("/auth", require("./routes/auth.js"));
app.use("/refresh", require("./routes/refresh.js"));
app.use("/logout", require("./routes/logout.js"));

app.use(verifyJWT);
app.use("/employees", require("./routes/api/employees.js"));
app.use("/users", require("./routes/api/users.js"));

app.all(/.*/, (req, res) => {
  res.status(404);
  if (req.accepts("html")) {
    res.sendFile(Path.join(__dirname, "public", "views", "404.html"));
  } else if (req.accepts("json")) {
    res.json({ error: "404 Not Found" });
  } else {
    res.type("txt").send({ error: "404 Not Found" });
  }
});

app.use(errorHandler);

mongoose.connection.once("open", () => {
  console.log("Connected to MongoDB");

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(__dirname);
  });
});
