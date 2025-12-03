
const express = require("express");
const cors = require("cors");
const verifyToken = require("./middleware/auth");
const routes = require("./routes");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

app.use(verifyToken, routes);

app.listen(8000, () => {
    console.log("Server Running at post 8000");
});
