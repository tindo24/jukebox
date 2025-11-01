import express from "express";
import tracksRouter from "#routes/tracks";
import playlistsRouter from "#routes/playlist";

const app = express();

// ✅ Middleware to parse JSON request bodies
app.use(express.json());

// ✅ Routes
app.use("/tracks", tracksRouter);
app.use("/playlists", playlistsRouter);

// ✅ Root route (optional)
app.get("/", (req, res) => {
  res.send("🎵 Jukebox API is running!");
});

// ✅ 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ✅ Error-handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
