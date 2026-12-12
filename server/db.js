import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifySeverity } from './severity.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'incidents.db');

export const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    people_affected INTEGER NOT NULL DEFAULT 0,
    contact TEXT,
    severity TEXT NOT NULL,
    severity_reasons TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Reported',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

export function seedIfEmpty() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM incidents').get();
  if (count > 0) return;

  const samples = [
    {
      title: 'Flash flood waterlogging near low-lying residential block',
      description: 'Heavy overnight rain caused rapid water rise blocking main access road and ground floors.',
      category: 'flood',
      location: 'Tambaram East, Chennai',
      peopleAffected: 35,
      contact: '+91 98400 11223',
      status: 'In Progress',
    },
    {
      title: 'Transformer short-circuit spark and heavy smoke',
      description: 'Utility pole sparking near commercial lane; power shutoff and fire unit requested.',
      category: 'fire',
      location: 'Guindy Industrial Estate, Chennai',
      peopleAffected: 12,
      contact: 'control@disaster360.local',
      status: 'Pending',
    },
    {
      title: 'Two-vehicle collision delaying emergency lane',
      description: 'Minor injuries reported; traffic cleared to one side while medical team checks commuters.',
      category: 'accident',
      location: 'GST Road, Chromepet',
      peopleAffected: 4,
      contact: null,
      status: 'Resolved',
    },
  ];

  const insert = db.prepare(`
    INSERT INTO incidents
      (title, description, category, location, people_affected, contact, severity, severity_reasons, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();
  for (const s of samples) {
    const { severity, reasons } = classifySeverity(s);
    insert.run(
      s.title,
      s.description,
      s.category,
      s.location,
      s.peopleAffected,
      s.contact,
      severity,
      JSON.stringify(reasons),
      s.status,
      now,
      now
    );
  }
}
