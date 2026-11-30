import { spawn } from "node:child_process";
const port = process.env.PORT || "5173";
const p = spawn(process.execPath, ["node_modules/@react-router/dev/bin.js", "dev", "--port", port, "--host", "127.0.0.1"], { stdio: "inherit" });
p.on("exit", (c) => process.exit(c ?? 0));
