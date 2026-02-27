import path from "path";
import fs from "fs";

const initSqlJs = require("sql.js");

const DB_PATH = path.join(__dirname, "..", "data", "tender_system.db");

// Ensure data directory exists
const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Wrapper class to provide a similar API to better-sqlite3
class DatabaseWrapper {
  private _db: any = null;

  get raw(): any {
    return this._db;
  }

  setDb(database: any) {
    this._db = database;
  }

  prepare(sql: string) {
    const self = this;
    return {
      run(...params: any[]) {
        self._db.run(sql, params);
        const result = self._db.exec("SELECT last_insert_rowid() as id");
        const lastInsertRowid = result.length > 0 ? result[0].values[0][0] : 0;
        self.save();
        return { lastInsertRowid, changes: self._db.getRowsModified() };
      },
      get(...params: any[]) {
        try {
          const stmt = self._db.prepare(sql);
          if (params.length > 0) stmt.bind(params);
          if (stmt.step()) {
            const columns = stmt.getColumnNames();
            const values = stmt.get();
            stmt.free();
            const row: any = {};
            columns.forEach((col: string, i: number) => {
              row[col] = values[i];
            });
            return row;
          }
          stmt.free();
          return undefined;
        } catch (e) {
          return undefined;
        }
      },
      all(...params: any[]) {
        try {
          const stmt = self._db.prepare(sql);
          if (params.length > 0) stmt.bind(params);
          const rows: any[] = [];
          while (stmt.step()) {
            const columns = stmt.getColumnNames();
            const values = stmt.get();
            const row: any = {};
            columns.forEach((col: string, i: number) => {
              row[col] = values[i];
            });
            rows.push(row);
          }
          stmt.free();
          return rows;
        } catch (e) {
          return [];
        }
      },
    };
  }

  exec(sql: string) {
    this._db.exec(sql);
    this.save();
  }

  save() {
    try {
      const data = this._db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(DB_PATH, buffer);
    } catch (e) {
      // silent save error
    }
  }
}

const dbWrapper = new DatabaseWrapper();

export async function initializeDatabase(): Promise<void> {
  const SQL = await initSqlJs();

  let db: any;
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  dbWrapper.setDb(db);

  db.exec(`
    CREATE TABLE IF NOT EXISTS contractors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wallet_address TEXT UNIQUE,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      company_registration TEXT,
      reputation_score REAL DEFAULT 5.0,
      past_projects INTEGER DEFAULT 0,
      completion_rate REAL DEFAULT 100.0,
      average_rating REAL DEFAULT 5.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS tenders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      budget REAL NOT NULL,
      deadline TEXT NOT NULL,
      requirements TEXT,
      status TEXT DEFAULT 'open',
      created_by TEXT,
      winner_id INTEGER,
      contract_tx_hash TEXT,
      blockchain_tender_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS bids (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tender_id INTEGER NOT NULL,
      contractor_id INTEGER NOT NULL,
      bid_amount REAL NOT NULL,
      proposal TEXT,
      estimated_completion_days INTEGER,
      ai_score REAL,
      ai_breakdown TEXT,
      status TEXT DEFAULT 'submitted',
      tx_hash TEXT,
      blockchain_bid_id INTEGER,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS audit_trail (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      user_wallet TEXT NOT NULL,
      details TEXT,
      block_hash TEXT,
      tx_hash TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS blockchain_blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      block_number INTEGER,
      block_hash TEXT,
      previous_hash TEXT,
      transactions_count INTEGER,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS smart_contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contract_name TEXT,
      contract_address TEXT,
      abi_hash TEXT,
      deployed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      network TEXT
    );
  `);

  dbWrapper.save();
  console.log("✅ Database initialized successfully");
}

export default dbWrapper;
