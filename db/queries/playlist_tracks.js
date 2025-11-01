import db from "#db/client";

export async function getTracksByPlaylistId(playlist_id) {
  const { rows } = await db.query(
    `SELECT t.* 
     FROM tracks t
     JOIN playlists_tracks pt ON t.id = pt.track_id
     WHERE pt.playlist_id = $1
     ORDER BY t.id`,
    [playlist_id]
  );
  return rows;
}

export async function addTrackToPlaylist(playlist_id, track_id) {
  try {
    const { rows } = await db.query(
      `INSERT INTO playlists_tracks (playlist_id, track_id)
       VALUES ($1, $2)
       RETURNING *`,
      [playlist_id, track_id]
    );
    return rows[0];
  } catch (err) {
    if (err.code === "23505") {
      // unique constraint violation
      throw new Error("Track already in playlist");
    }
    throw err;
  }
}
