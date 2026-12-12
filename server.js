const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));
app.use(express.static(__dirname));

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "sokovmcdigital",
    version: "1797048946"
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`SokovmcDigital server running on port ${PORT}`);
});
