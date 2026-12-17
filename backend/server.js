const http = require("http");

const tasks = [{ id: 1, title: "First task", done: false }];
let nextId = 2;

function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method === "GET" && req.url === "/health") return send(res, 200, { ok: true });
  if (req.method === "GET" && req.url === "/api/tasks") return send(res, 200, tasks);

  if (req.method === "POST" && req.url === "/api/tasks") {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        const { title } = JSON.parse(data || "{}");
        if (!title) return send(res, 400, { error: "title required" });
        const task = { id: nextId++, title, done: false };
        tasks.push(task);
        send(res, 201, task);
      } catch {
        send(res, 400, { error: "invalid JSON" });
      }
    });
    return;
  }

  send(res, 404, { error: "not found" });
});

server.listen(3001, () => console.log("app-a backend on http://localhost:3001"));
