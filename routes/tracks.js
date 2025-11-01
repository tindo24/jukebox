import express from "express";
import { getAllTracks, getTrackById } from "#db/queries/tracks";

const router = express.Router();

// GET /tracks → send array of all tracks
router.get("/", async (req, res) => {
  try {
    const tracks = await getAllTracks();
    res.status(200).json(tracks);
  } catch (err) {
    console.error("Error fetching tracks:", err);
    res.status(500).json({ error: "Failed to fetch tracks" });
  }
});

// GET /tracks/:id → send single track by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    // ✅ Check if id is a valid number
    const numId = Number(id);
    if (Number.isNaN(numId) || numId <= 0) {
      return res.status(400).json({ error: "Invalid track ID" });
    }
    const track = await getTrackById(id);

    if (!track) {
      return res.status(404).json({ error: "Track not found" });
    }

    res.status(200).json(track);
  } catch (err) {
    console.error("Error fetching track by ID:", err);
    res.status(500).json({ error: "Failed to fetch track" });
  }
});

export default router;
