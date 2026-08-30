import express from "express";
import next from "next";

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = 3000;

const nextApp = next({ dev, hostname, port });
const handle = nextApp.getRequestHandler();

async function startServer() {
  await nextApp.prepare();
  const server = express();

  server.use(express.json({ limit: "10mb" }));

  server.all("*", (req, res) => {
    return handle(req, res);
  });

  server.listen(port, hostname, () => {
    console.log(
      `> DevAgency Workspace Manager running on http://${hostname}:${port}`,
    );
  });
}

startServer().catch((err) => {
  console.error("Error starting Next.js server:", err);
  process.exit(1);
});
