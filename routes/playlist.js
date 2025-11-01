import express from "express";
import {
  getAllPlaylists,
  getPlaylistById,
  createPlaylist,
} from "#db/queries/playlist";
import {
  getTracksByPlaylistId,
  addTrackToPlaylist,
} from "#db/queries/playlist_tracks";
import { getTrackById } from "#db/queries/tracks";

const router = express.Router();

/**
 * GET /playlists
 */
router.get("/", async (req, res) => {
  try {
    const playlists = await getAllPlaylists();
    res.status(200).json(playlists);
  } catch (err) {
    console.error("Error fetching playlists:", err);
    res.status(400).json({ error: "Failed to fetch playlists" });
  }
});

/**
 * POST /playlists
 */
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) {
      return res
        .status(400)
        .json({ error: "Missing required fields: name and description" });
    }

    const playlist = await createPlaylist({ name, description });
    res.status(201).json(playlist);
  } catch (err) {
    console.error("Error creating playlist:", err);
    res.status(400).json({ error: "Failed to create playlist" });
  }
});

/**
 * GET /playlists/:id
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Check if id is numeric
    const numId = Number(id);
    if (Number.isNaN(numId) || numId <= 0) {
      return res.status(400).json({ error: "Invalid playlist ID" });
    }
    const playlist = await getPlaylistById(id);

    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    res.status(200).json(playlist);
  } catch (err) {
    console.error("Error fetching playlist:", err);
    res.status(400).json({ error: "Failed to fetch playlist" });
  }
});

/**
 * GET /playlists/:id/tracks
 */
router.get("/:id/tracks", async (req, res) => {
  try {
    const { id } = req.params;

    // Check playlist existence first
    const playlist = await getPlaylistById(id);
    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    // Now get tracks for the playlist
    const tracks = await getTracksByPlaylistId(id);
    res.status(200).json(tracks);
  } catch (err) {
    console.error("Error fetching playlist tracks:", err);
    res.status(400).json({ error: "Failed to fetch playlist tracks" });
  }
});

/**
 * POST /playlists/:id/tracks
 * → Adds a track to playlist
 */
router.post("/:id/tracks", async (req, res) => {
  try {
    const { id } = req.params;
    const { trackId } = req.body;

    // 1️⃣ Validate IDs
    if (!trackId) {
      return res.status(400).json({ error: "Missing required field: trackId" });
    }

    const playlistId = Number(id);
    const trackID = Number(trackId);
    if (Number.isNaN(playlistId) || Number.isNaN(trackID)) {
      return res.status(400).json({ error: "Invalid ID format" });
    }

    // 2️⃣ Optional: verify playlist and track exist
    const playlist = await getPlaylistById(playlistId);
    if (!playlist) return res.status(404).json({ error: "Playlist not found" });

    const track = await getTrackById(trackID);
    if (!track) return res.status(400).json({ error: "Track not found" });

    // 3️⃣ Add track to playlist
    const playlistTrack = await addTrackToPlaylist(playlistId, trackID);
    res.status(201).json(playlistTrack);
  } catch (err) {
    console.error("Error adding track to playlist:", err);

    // 4️⃣ Handle duplicate (track already exists)
    if (err.code === "23505" || err.message === "Track already in playlist") {
      return res.status(400).json({ error: "Track already in playlist" });
    }

    res.status(400).json({ error: "Failed to add track to playlist" });
  }
});

export default router;
