import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import Database from "better-sqlite3";
import cookieParser from "cookie-parser";
import cors from "cors";
import { discoverJobs, matchJob } from "./src/services/gemini.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("jobs.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    linkedin_id TEXT,
    profile_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    company TEXT,
    location TEXT,
    description TEXT,
    url TEXT UNIQUE,
    source TEXT,
    match_score INTEGER,
    status TEXT DEFAULT 'discovered',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    job_id INTEGER,
    status TEXT DEFAULT 'applied',
    cover_letter TEXT,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(job_id) REFERENCES jobs(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());
  app.use(cors());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // OAuth Routes (Mock for LinkedIn)
  app.get("/api/auth/linkedin", (req, res) => {
    const redirectUri = `${process.env.APP_URL}/auth/callback`;
    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${redirectUri}&scope=r_liteprofile%20r_emailaddress`;
    res.json({ url: authUrl });
  });

  // Job Discovery Trigger
  app.post("/api/jobs/discover", async (req, res) => {
    try {
      const profile = {
        skills: ["React", "Node.js", "TypeScript", "AI"],
        seniority_level: "Senior",
        preferred_roles: ["Full Stack Engineer", "Software Architect"]
      };
      
      const newJobs = await discoverJobs(profile);
      
      for (const job of newJobs) {
        const match = await matchJob(profile, job.description);
        db.prepare(`
          INSERT OR IGNORE INTO jobs (title, company, location, description, url, source, match_score)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(job.title, job.company, job.location, job.description, job.url, "AI Discovery", match.score);
      }
      
      res.json({ message: "Discovery complete", count: newJobs.length });
    } catch (error) {
      console.error("Discovery error:", error);
      res.status(500).json({ error: "Failed to discover jobs" });
    }
  });

  // Job Routes
  app.get("/api/jobs", (req, res) => {
    const jobs = db.prepare("SELECT * FROM jobs ORDER BY created_at DESC").all();
    res.json(jobs);
  });

  app.post("/api/jobs/apply", (req, res) => {
    const { jobId, userId = 1 } = req.body;
    db.prepare("INSERT INTO applications (user_id, job_id) VALUES (?, ?)").run(userId, jobId);
    db.prepare("UPDATE jobs SET status = 'applied' WHERE id = ?").run(jobId);
    res.json({ message: "Applied successfully" });
  });

  app.get("/api/stats", (req, res) => {
    const stats = {
      applied: db.prepare("SELECT COUNT(*) as count FROM applications").get().count,
      discovered: db.prepare("SELECT COUNT(*) as count FROM jobs").get().count,
      interviews: 0,
      rejected: 0
    };
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
