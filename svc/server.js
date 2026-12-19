const http = require("http");
const leftPad = require("left-pad");

http
  .createServer((req, res) => res.end(`<h1>pe158 fixture</h1><pre>${leftPad("ok", 6, ".")}</pre>`))
  .listen(5173, "0.0.0.0");
