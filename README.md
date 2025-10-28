# VectorLite Client - TypeScript/JavaScript

TypeScript/JavaScript client library for [VectorLite](https://github.com/mmailhos/vectorlite) vector database.

## Installation

```bash
npm install vectorlite-client
```

## Usage

```typescript
import { VectorLiteClient } from 'vectorlite-client';

const client = new VectorLiteClient({ baseUrl: 'http://localhost:3002' });

// Health check
const health = await client.health();
console.log('Health:', health);

// Create collection
await client.createCollection('my_collection', 'hnsw');

// Add text
const { id } = await client.addText('my_collection', 'Hello VectorLite!');
console.log('Inserted vector ID:', id);

// Search
const results = await client.searchText('my_collection', 'Hello', 3);
console.log('Search results:', results);

// Save & load
await client.saveCollection('my_collection', './my_collection.vlc');
await client.loadCollection('./my_collection.vlc', 'loaded_collection');
```

## API Reference

See [src/client.ts](src/client.ts) for the complete API documentation.

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Build examples
npm run build:examples
```