import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "../data/complaints.json");
const SEED_FILE = DATA_FILE;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

async function readComplaints() {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(raw);
}
async function writeComplaints(rows) {
  await fs.writeFile(DATA_FILE, JSON.stringify(rows, null, 2), "utf8");
}

app.get("/api/health", (_req, res) => res.json({ status: "ok", mode: "demo-json-store" }));

app.get("/api/complaints", async (req, res, next) => {
  try {
    const { search = "", status = "All", category = "All" } = req.query;
    let rows = await readComplaints();
    const q = String(search).toLowerCase();
    if (q) rows = rows.filter(x => [x.id, x.studentName, x.registerNumber, x.title, x.department].some(v => String(v).toLowerCase().includes(q)));
    if (status !== "All") rows = rows.filter(x => x.status === status);
    if (category !== "All") rows = rows.filter(x => x.category === category);
    rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ complaints: rows });
  } catch (e) { next(e); }
});

app.get("/api/complaints/stats", async (_req, res, next) => {
  try {
    const rows = await readComplaints();
    res.json({
      total: rows.length,
      pending: rows.filter(x => x.status === "Pending").length,
      inProgress: rows.filter(x => x.status === "In Progress").length,
      resolved: rows.filter(x => x.status === "Resolved").length
    });
  } catch (e) { next(e); }
});

app.post("/api/complaints", async (req, res, next) => {
  try {
    const required = ["studentName", "registerNumber", "department", "category", "title", "description", "location"];
    for (const field of required) {
      if (!String(req.body[field] || "").trim()) return res.status(400).json({ message: `${field} is required.` });
    }
    const rows = await readComplaints();
    const nextId = `CMP-${1001 + Math.max(0, ...rows.map(x => Number(x.id.split("-")[1]) - 1000))}`;
    const complaint = {
      id: nextId, ...Object.fromEntries(required.map(k => [k, String(req.body[k]).trim()])),
      status: "Pending", priority: req.body.priority || "Medium", createdAt: new Date().toISOString()
    };
    rows.push(complaint);
    await writeComplaints(rows);
    res.status(201).json({ complaint });
  } catch (e) { next(e); }
});

app.patch("/api/complaints/:id", async (req, res, next) => {
  try {
    const allowed = ["Pending", "In Progress", "Resolved"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid complaint status." });
    const rows = await readComplaints();
    const index = rows.findIndex(x => x.id === req.params.id);
    if (index < 0) return res.status(404).json({ message: "Complaint not found." });
    rows[index].status = req.body.status;
    rows[index].updatedAt = new Date().toISOString();
    await writeComplaints(rows);
    res.json({ complaint: rows[index] });
  } catch (e) { next(e); }
});

app.delete("/api/complaints/:id", async (req, res, next) => {
  try {
    const rows = await readComplaints();
    const nextRows = rows.filter(x => x.id !== req.params.id);
    if (nextRows.length === rows.length) return res.status(404).json({ message: "Complaint not found." });
    await writeComplaints(nextRows);
    res.json({ message: "Complaint deleted." });
  } catch (e) { next(e); }
});

app.post("/api/demo/reset", async (_req, res, next) => {
  try {
    const seed = JSON.parse(await fs.readFile(SEED_FILE, "utf8"));
    await writeComplaints(seed);
    res.json({ message: "Demo data restored." });
  } catch (e) { next(e); }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Demo server error." });
});

app.listen(PORT, () => console.log(`CampusDesk demo API: http://localhost:${PORT}`));
