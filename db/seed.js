import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  try {
    // 1️⃣ Clear existing data
    console.log("🧹 Clearing old data...");
    await db.query("DELETE FROM playlists_tracks;");
    await db.query("DELETE FROM playlists;");
    await db.query("DELETE FROM tracks;");
    console.log("✅ Tables cleared.");

    // 2️⃣ Insert 20 tracks
    console.log("🎵 Inserting tracks...");
    const trackResults = [];
    for (let i = 1; i <= 20; i++) {
      const name = `Track ${i}`;
      const duration = Math.floor(Math.random() * 200000) + 120000; // 2–5 min
      const { rows } = await db.query(
        `INSERT INTO tracks (name, duration_ms)
         VALUES ($1, $2)
         RETURNING *;`,
        [name, duration]
      );
      trackResults.push(rows[0]);
    }
    console.log(`✅ Inserted ${trackResults.length} tracks.`);

    // 3️⃣ Insert 10 playlists
    console.log("🎧 Inserting playlists...");
    const playlistResults = [];
    for (let i = 1; i <= 10; i++) {
      const name = `Playlist ${i}`;
      const description = `This is playlist number ${i}`;
      const { rows } = await db.query(
        `INSERT INTO playlists (name, description)
         VALUES ($1, $2)
         RETURNING *;`,
        [name, description]
      );
      playlistResults.push(rows[0]);
    }
    console.log(`✅ Inserted ${playlistResults.length} playlists.`);

    // 4️⃣ Insert 15 playlist-track relationships
    console.log("🔗 Creating playlist–track relationships...");
    const playlistTrackPromises = [];

    for (let i = 0; i < 15; i++) {
      const playlist =
        playlistResults[Math.floor(Math.random() * playlistResults.length)];
      const track =
        trackResults[Math.floor(Math.random() * trackResults.length)];

      playlistTrackPromises.push(
        db.query(
          `
          INSERT INTO playlists_tracks (playlist_id, track_id)
          VALUES ($1, $2)
          ON CONFLICT (playlist_id, track_id) DO NOTHING;
          `,
          [playlist.id, track.id]
        )
      );
    }

    await Promise.all(playlistTrackPromises);
    console.log(
      `✅ Inserted ${playlistTrackPromises.length} playlist-track links.`
    );

    console.log("🎉 Database seeded successfully!");
  } catch (err) {
    console.error("❌ Error seeding database:", err);
  }
}
