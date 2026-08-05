import mongoose from "mongoose";

// Mongoose keeps a connection pool internally (default maxPoolSize: 100),
// so a single connect() call here is all a horizontally-scaled Node
// deployment needs — every request reuses the pool instead of opening
// a new connection.
export async function connectDB(uri) {
  mongoose.set("strictQuery", true);

  mongoose.connection.on("connected", () => {
    console.log("[db] connected");
  });
  mongoose.connection.on("error", (err) => {
    console.error("[db] connection error:", err.message);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("[db] disconnected");
  });

  await mongoose.connect(uri, {
    maxPoolSize: 20,
  });

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
