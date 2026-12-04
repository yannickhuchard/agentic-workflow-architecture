#!/usr/bin/env node
// Prints a new API key for the public server and the SHA-256 hash to add to AWA_MCP_API_KEYS.
// Give the key to the client it is for, once; put only the hash on the server. Nothing is written to disk.
import { new_key, key_hash } from '../src/rate-limit.js';

const key = new_key();
process.stdout.write(`Key (give it to the client; it is shown once and kept nowhere):\n  ${key}\n\nHash (add it to AWA_MCP_API_KEYS, comma-separated):\n  ${key_hash(key)}\n\nThe client sends: Authorization: Bearer <key>\n`);
