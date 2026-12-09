const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/about", (req, res) => {
  res.json({ name: "Karim", learning: "Express" });
});

app.listen(3000, () => console.log("Running on http://localhost:3000"));
