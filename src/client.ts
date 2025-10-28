/// <reference lib="DOM" />

export interface VectorLiteOptions {
  baseUrl?: string;
}

export interface CollectionInfo {
  name: string;
  count: number;
  is_empty: boolean;
  dimension: number;
}

export interface Vector {
  id: number;
  values: number[];
  text: string;
  metadata?: Record<string, any> | null;
}

export interface SearchResult {
  id: number;
  score: number;
  text: string;
  metadata?: Record<string, any> | null;
}

export interface SearchResponse {
  results: SearchResult[];
}

export interface ListCollectionsResponse {
  collections: string[];
}

export interface CollectionInfoResponse {
  info: CollectionInfo;
}

export interface CreateCollectionRequest {
  name: string;
  index_type: "flat" | "hnsw";
  metric?: string;
}

export interface CreateCollectionResponse {
  name: string;
}

export interface AddTextRequest {
  text: string;
  metadata?: Record<string, any>;
}

export interface AddTextResponse {
  id: number;
}

export interface SearchTextRequest {
  query: string;
  k?: number;
  similarity_metric?: "cosine" | "euclidean" | "manhattan" | "dotproduct";
}

export interface SaveCollectionRequest {
  file_path: string;
}

export interface SaveCollectionResponse {
  file_path: string;
}

export interface LoadCollectionRequest {
  file_path: string;
  collection_name?: string;
}

export interface LoadCollectionResponse {
  collection_name: string;
}

export interface ErrorResponse {
  message: string;
}

export class VectorLiteClient {
  private baseUrl: string;

  constructor(options: VectorLiteOptions = {}) {
    this.baseUrl = options.baseUrl || "http://localhost:3002";

    // Check if fetch is available (requires Node.js 18+ or browser environment)
    if (typeof fetch === 'undefined') {
      throw new Error(
        'fetch is not available. This library requires Node.js 18+ or a browser environment with fetch support. ' +
        'For older Node.js versions, consider using a polyfill like "node-fetch".'
      );
    }
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const options: RequestInit = {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    };

    const res = await fetch(url, options);

    if (!res.ok) {
      const text = await res.text();
      throw new Error(
        `HTTP ${res.status} ${res.statusText} for ${method} ${path}: ${text}`
      );
    }

    return res.json() as Promise<T>;
  }

  // ---- Health ----
  async health(): Promise<{ status: string; service: string }> {
    return this.request("GET", "/health");
  }

  // ---- Collections ----
  async listCollections(): Promise<ListCollectionsResponse> {
    return this.request<ListCollectionsResponse>("GET", "/collections");
  }

  async getCollection(name: string): Promise<CollectionInfoResponse> {
    return this.request<CollectionInfoResponse>("GET", `/collections/${name}`);
  }

  async createCollection(
    name: string,
    indexType: "hnsw" | "flat",
    metric?: string
  ): Promise<CreateCollectionResponse> {
    return this.request<CreateCollectionResponse>("POST", "/collections", {
      name,
      index_type: indexType,
      metric,
    });
  }

  async deleteCollection(name: string): Promise<CreateCollectionResponse> {
    return this.request<CreateCollectionResponse>(
      "DELETE",
      `/collections/${name}`
    );
  }

  // ---- Text / Vector operations ----
  async addText(
    collection: string,
    text: string,
    metadata?: Record<string, any>
  ): Promise<AddTextResponse> {
    return this.request<AddTextResponse>(
      "POST",
      `/collections/${collection}/text`,
      { text, metadata }
    );
  }

  async getVector(collection: string, id: number): Promise<{ vector: Vector }> {
    return this.request<{ vector: Vector }>(
      "GET",
      `/collections/${collection}/vectors/${id}`
    );
  }

  async deleteVector(collection: string, id: number): Promise<void> {
    return this.request<void>(
      "DELETE",
      `/collections/${collection}/vectors/${id}`
    );
  }

  // ---- Search ----
  async searchText(
    collection: string,
    query: string,
    k: number = 10,
    similarity_metric?: "cosine" | "euclidean" | "manhattan" | "dotproduct"
  ): Promise<SearchResponse> {
    return this.request<SearchResponse>(
      "POST",
      `/collections/${collection}/search/text`,
      { query, k, similarity_metric }
    );
  }

  // ---- Persistence ----
  async saveCollection(
    collection: string,
    filePath: string
  ): Promise<SaveCollectionResponse> {
    return this.request<SaveCollectionResponse>(
      "POST",
      `/collections/${collection}/save`,
      { file_path: filePath }
    );
  }

  async loadCollection(
    filePath: string,
    collectionName?: string
  ): Promise<LoadCollectionResponse> {
    return this.request<LoadCollectionResponse>("POST", `/collections/load`, {
      file_path: filePath,
      collection_name: collectionName,
    });
  }
}

