import { VectorLiteClient } from "../src/client";

(async () => {
  const client = new VectorLiteClient({ baseUrl: "http://localhost:3002" });

  // Health check
  const health = await client.health();
  console.log("Health:", health);

  // Create collection
  await client.createCollection("test_hnsw", "hnsw");

  // Add text
  const { id } = await client.addText("test_hnsw", "Hello VectorLite!");
  console.log("Inserted vector ID:", id);

  // Search
  const results = await client.searchText("test_hnsw", "Hello", 3);
  console.log("Search results:", results);

  // Save & load
  await client.saveCollection("test_hnsw", "./test_hnsw.vlc");
  await client.loadCollection("./test_hnsw.vlc", "loaded_hnsw");
})();
