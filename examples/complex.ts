import { VectorLiteClient } from "../src/client";

interface Book {
  title: string;
  author: string;
  year: number;
  category: string;
}

/**
 * A more complex example demonstrating:
 * - Working with multiple collections
 * - Using metadata
 * - Different index types (flat vs hnsw)
 * - Different similarity metrics
 * - Batch operations
 * - Querying and filtering
 * - Error handling
 */
(async () => {
  const client = new VectorLiteClient({ baseUrl: "http://localhost:3002" });

  try {
    // Check server health
    const health = await client.health();
    console.log("✓ Server health:", health);

    // Create two collections with different index types
    console.log("\n📚 Creating collections...");
    
    // Clean up existing collections if they exist
    try {
      await client.deleteCollection("books_flat");
      await client.deleteCollection("books_hnsw");
      await client.deleteCollection("books_flat_reloaded");
      await client.deleteCollection("books_hnsw_reloaded");
      console.log("✓ Cleaned up any existing collections");
    } catch (e) {
      // Collections might not exist, that's fine
    }
    
    await client.createCollection("books_flat", "flat");
    await client.createCollection("books_hnsw", "hnsw", "cosine");
    console.log("✓ Created two collections (flat and hnsw)");

    // Sample library data
    const books: Book[] = [
      {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        year: 1925,
        category: "fiction",
      },
      {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        year: 1960,
        category: "fiction",
      },
      {
        title: "1984",
        author: "George Orwell",
        year: 1949,
        category: "fiction",
      },
      {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        year: 1813,
        category: "fiction",
      },
      {
        title: "The Catcher in the Rye",
        author: "J.D. Salinger",
        year: 1951,
        category: "fiction",
      },
      {
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        year: 1988,
        category: "science",
      },
      {
        title: "The Selfish Gene",
        author: "Richard Dawkins",
        year: 1976,
        category: "science",
      },
      {
        title: "Sapiens",
        author: "Yuval Noah Harari",
        year: 2011,
        category: "history",
      },
    ];

    // Add books to both collections with metadata
    console.log("\n📖 Adding books to collections...");
    const descriptions = [
      "Classic American novel about the Jazz Age",
      "Coming-of-age story about racial injustice",
      "Dystopian novel about totalitarian society",
      "Romantic novel about social expectations",
      "Coming-of-age story about teenage rebellion",
      "Popular science book about cosmology",
      "Exploration of evolution and genetics",
      "History of humankind",
    ];

    for (let i = 0; i < books.length; i++) {
      const book = books[i];
      const text = `${book.title} by ${book.author} - ${descriptions[i]}`;

      // Add to flat index
      await client.addText("books_flat", text, {
        title: book.title,
        author: book.author,
        year: book.year,
        category: book.category,
      });

      // Add to hnsw index
      await client.addText("books_hnsw", text, {
        title: book.title,
        author: book.author,
        year: book.year,
        category: book.category,
      });
    }
    console.log(`✓ Added ${books.length} books to both collections`);

    // List all collections
    console.log("\n📋 Listing all collections...");
    const collections = await client.listCollections();
    console.log("Collections:", collections.collections);

    // Get info about collections
    console.log("\n📊 Collection info...");
    const flatInfo = await client.getCollection("books_flat");
    const hnswInfo = await client.getCollection("books_hnsw");
    console.log("Flat index:", flatInfo.info);
    console.log("HNSW index:", hnswInfo.info);

    // Search for fiction books using flat index
    console.log("\n🔍 Searching for 'fiction books' in flat index...");
    const fictionResults = await client.searchText("books_flat", "fiction books", 3);
    console.log("Results:");
    fictionResults.results.forEach((result, idx) => {
      console.log(`  ${idx + 1}. Score: ${result.score.toFixed(4)} | ${result.metadata?.title} (${result.metadata?.category})`);
    });

    // Search for science books using HNSW index with different similarity metrics
    console.log("\n🔍 Searching for 'science and evolution' in HNSW index (cosine)...");
    const scienceResults = await client.searchText("books_hnsw", "science and evolution", 3, "cosine");
    console.log("Results:");
    scienceResults.results.forEach((result, idx) => {
      console.log(`  ${idx + 1}. Score: ${result.score.toFixed(4)} | ${result.metadata?.title} (${result.metadata?.category})`);
    });

    // Search with different metrics on HNSW (must match the index's metric)
    console.log("\n🔍 Searching for 'history of humans' using cosine distance...");
    const historyResults = await client.searchText("books_hnsw", "history of humans", 3, "cosine");
    console.log("Results:");
    historyResults.results.forEach((result, idx) => {
      console.log(`  ${idx + 1}. Score: ${result.score.toFixed(4)} | ${result.metadata?.title}`);
    });

    // Get a specific vector by ID
    console.log("\n🔎 Getting vector by ID...");
    const vector = await client.getVector("books_hnsw", 0);
    console.log("Vector:", {
      id: vector.vector.id,
      text: vector.vector.text,
      metadata: vector.vector.metadata,
    });

    // Advanced: Compare results between flat and hnsw for same query
    console.log("\n⚖️ Comparing flat vs HNSW index performance for 'The Great Gatsby'...");
    const flatCompare = await client.searchText("books_flat", "The Great Gatsby by F. Scott Fitzgerald", 3);
    const hnswCompare = await client.searchText("books_hnsw", "The Great Gatsby by F. Scott Fitzgerald", 3);

    console.log("Flat index results:");
    flatCompare.results.forEach((r, idx) => {
      console.log(`  ${idx + 1}. ${r.metadata?.title} - Score: ${r.score.toFixed(4)}`);
    });

    console.log("HNSW index results:");
    hnswCompare.results.forEach((r, idx) => {
      console.log(`  ${idx + 1}. ${r.metadata?.title} - Score: ${r.score.toFixed(4)}`);
    });

    // Save collections
    console.log("\n💾 Saving collections...");
    await client.saveCollection("books_flat", "./books_flat.vlc");
    await client.saveCollection("books_hnsw", "./books_hnsw.vlc");
    console.log("✓ Collections saved");

    // Reload them with new names
    console.log("\n📂 Loading collections with new names...");
    await client.loadCollection("./books_flat.vlc", "books_flat_reloaded");
    await client.loadCollection("./books_hnsw.vlc", "books_hnsw_reloaded");
    console.log("✓ Collections reloaded");

    // Verify reloaded collections work
    console.log("\n✅ Testing reloaded collections...");
    const reloadedResults = await client.searchText("books_flat_reloaded", "classic American literature", 2);
    console.log("Search in reloaded collection:");
    reloadedResults.results.forEach((r, idx) => {
      console.log(`  ${idx + 1}. ${r.metadata?.title}`);
    });

    // Cleanup: Delete the reloaded collections
    console.log("\n🧹 Cleaning up...");
    await client.deleteCollection("books_flat_reloaded");
    await client.deleteCollection("books_hnsw_reloaded");
    console.log("✓ Cleanup complete");

    console.log("\n✨ Example completed successfully!");

  } catch (error) {
    console.error("❌ Error occurred:", error);
    throw error;
  }
})();

