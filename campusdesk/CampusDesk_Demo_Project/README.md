# CampusDesk – College Complaint Management System

A ready-to-run demonstration project for managing college complaints.

## Stack
- Frontend: React + Vite + CSS
- Backend: Node.js + Express
- Demo data: local JSON file (`backend/data/complaints.json`)
- No MongoDB, MySQL, Firebase, database account, or `.env` setup is required.

## Run
Requirements: Node.js 18+.

1. Extract the ZIP and open `CampusDesk_Demo_Project` in VS Code.
2. Open Terminal in the project root.
3. Run:
   ```bash
   npm install
   npm run install:all
   npm run dev
   ```
4. Open http://localhost:5173

## Demo admin login
- Email: `admin@campusdesk.demo`
- Password: `Campus@123`

## Included
- Dashboard statistics
- Complaint list, search, and status filters
- Complaint details
- Update complaint status: Pending, In Progress, Resolved
- Add a complaint
- Delete a complaint
- Responsive layout

## Demo database note
The backend stores records in `backend/data/complaints.json`. This is a local demo data store, not MongoDB or a production database. Changes persist on this computer while the project folder and JSON file remain intact. Use the reset endpoint only if you want to restore the original demonstration records.

## Demo API
- `GET /api/complaints`
- `GET /api/complaints/stats`
- `POST /api/complaints`
- `PATCH /api/complaints/:id`
- `DELETE /api/complaints/:id`
- `POST /api/demo/reset`

This project is for learning and presentation. Do not use it for real student personal information or as a live college system without proper authentication, authorization, audit logs, backups, privacy review, and a real managed database.
