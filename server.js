const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "sokovmcdigital",
    version: "1797048946"
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`sokovmcdigital server running on port ${PORT}`);
});
