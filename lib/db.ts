import mysql from "mysql2/promise"
import fs from "fs"
import path from "path"

let initialized = false
let pool: mysql.Pool | null = null

// Database configuration from environment variables
const dbConfig = {
  host: process.env.MYSQL_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "autoflow",
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || "10"),
  acquireTimeout: parseInt(process.env.DB_ACQUIRE_TIMEOUT || "60000"),
  timeout: parseInt(process.env.DB_TIMEOUT || "60000"),
  reconnect: true,
  ssl: process.env.DB_SSL === "true" ? {
    ca: process.env.DB_SSL_CA,
    cert: process.env.DB_SSL_CERT,
    key: process.env.DB_SSL_KEY,
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false"
  } : undefined
}

// Create connection pool for better performance and security
function createPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...dbConfig,
      multipleStatements: false, // Security: Prevent SQL injection through multiple statements
      namedPlaceholders: true,
      supportBigNumbers: true,
      bigNumberStrings: true,
      dateStrings: false,
      debug: process.env.NODE_ENV === "development",
      charset: "utf8mb4"
    })

    // Handle pool connection events
    pool.on('connection', (connection) => {
      console.log('New connection established with thread id', connection.threadId)
    })

    // Note: mysql2 pools don't have error events in the same way
    // We'll handle errors at the query level instead
  }
  return pool
}

// Initialize database and tables
export async function initializeDatabase() {
  if (initialized) return
  
  if (!dbConfig.password && process.env.NODE_ENV === "production") {
    throw new Error("Database password is required in production")
  }
  
  // First connect without database to create it if needed
  try {
    const connection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      ssl: dbConfig.ssl,
      multipleStatements: true
    })
    
    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    await connection.end()
    
    // Now connect with database selected and create tables
    const dbConnection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database,
      ssl: dbConfig.ssl,
      multipleStatements: true
    })
    
    // Create tables from schema
    const schemaPath = path.join(process.cwd(), "lib", "schema.sql")
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at ${schemaPath}`)
    }
    
    const schema = fs.readFileSync(schemaPath, "utf8")
    await dbConnection.query(schema)
    console.log("Database and tables initialized successfully")
    
    await dbConnection.end()
    initialized = true
  } catch (error) {
    console.error("Database initialization error:", error)
    throw error
  }
}

// Get database connection from pool
export async function getConnection() {
  await initializeDatabase()
  const dbPool = createPool()
  return await dbPool.getConnection()
}

// Execute a query with proper error handling and security
export async function query(sql: string, params: any[] = []): Promise<any> {
  // Ensure database is initialized
  await initializeDatabase()
  
  const dbPool = createPool()
  let connection: mysql.PoolConnection | null = null
  
  try {
    connection = await dbPool.getConnection()
    
    // Log queries in development (but not the params for security)
    if (process.env.NODE_ENV === "development") {
      console.log("Executing query:", sql.substring(0, 100) + (sql.length > 100 ? "..." : ""))
    }
    
    const [results] = await connection.execute(sql, params)
    return results
  } catch (error) {
    console.error("Database query error:", {
      error: error instanceof Error ? error.message : error,
      sql: sql.substring(0, 100) + (sql.length > 100 ? "..." : "")
    })
    throw error
  } finally {
    if (connection) {
      connection.release()
    }
  }
}

// Execute a transaction with rollback support
export async function transaction(queries: Array<{ sql: string; params?: any[] }>): Promise<any[]> {
  await initializeDatabase()
  
  const dbPool = createPool()
  let connection: mysql.PoolConnection | null = null
  
  try {
    connection = await dbPool.getConnection()
    await connection.beginTransaction()
    
    const results = []
    for (const queryObj of queries) {
      const [result] = await connection.execute(queryObj.sql, queryObj.params || [])
      results.push(result)
    }
    
    await connection.commit()
    return results
  } catch (error) {
    if (connection) {
      await connection.rollback()
    }
    console.error("Transaction error:", error)
    throw error
  } finally {
    if (connection) {
      connection.release()
    }
  }
}

// Clean shutdown
export async function closePool() {
  if (pool) {
    await pool.end()
    pool = null
    initialized = false
    console.log("Database pool closed")
  }
}

// Health check
export async function healthCheck(): Promise<boolean> {
  try {
    await query("SELECT 1 as health")
    return true
  } catch {
    return false
  }
}

