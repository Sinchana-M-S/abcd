# Connecting MongoDB Compass to Agentic Shield

The app uses **MONGO_URI** and **MONGO_DB_NAME** from `.env.local` (project root). Defaults: `mongodb://localhost:27017` and database `agentic_shield`.

---

## Option 1: Local MongoDB (localhost)

### 1. Make sure MongoDB is running

- **Windows:** Open **Services** (Win + R → `services.msc`), find **MongoDB Server**, ensure it’s **Running**.  
  Or in a terminal: `net start MongoDB`
- **Or install MongoDB:** https://www.mongodb.com/try/download/community (choose Windows + “Install MongoDB as a Service”).

### 2. Connect in Compass

1. Open **MongoDB Compass**.
2. In the connection box, use exactly:
   ```text
   mongodb://localhost:27017
   ```
3. Click **Connect**.
4. In the left sidebar, open the database named **agentic_shield** (same as **MONGO_DB_NAME** in `.env.local`).

You should see collections such as `loan_documents`, `signed_documents`, and GridFS (`fs.files`, `fs.chunks`) after seeding.

---

## Option 2: MongoDB Atlas (cloud)

If you don’t want to run MongoDB locally:

1. Create a free cluster at https://www.mongodb.com/cloud/atlas and get the **connection string** (e.g. `mongodb+srv://user:password@cluster.xxxxx.mongodb.net/`).
2. In **.env.local** (project root), set:
   ```env
   MONGO_URI=mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/agentic_shield?retryWrites=true&w=majority
   MONGO_DB_NAME=agentic_shield
   ```
   Replace `USER`, `PASSWORD`, and the cluster host. The path after `.net/` is the database name.
3. In **Compass**, paste that same **MONGO_URI** (with your real password) into the connection string field and connect. Then open the **agentic_shield** database.

---

## Quick checks

- **Compass:** Connection string = `mongodb://localhost:27017`, then select database **agentic_shield**.
- **Backend:** After starting the app, you should see in the terminal: `[OK] Connected to MongoDB at ...`. If you see `[WARN] MongoDB not available`, the server isn’t reachable (not running, wrong host/port, or firewall).
- **Seed data:** Run `python seed_loans.py` from the `agentic-shield` folder to populate loan templates so you see data in Compass.
