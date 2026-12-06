/**
 * IndexedDB storage & lightweight audio tag parser for RetroPlayer H5.
 * Persists local audio files, extracted metadata/cover art, crate selection, and settings.
 */

const DB_NAME = 'retroplayer_h5_db';
const DB_VERSION = 1;
const STORE_TRACKS = 'tracks';
const STORE_META = 'meta';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_TRACKS)) {
        db.createObjectStore(STORE_TRACKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbTx(storeName, mode, fn) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const res = fn(store);
        tx.oncomplete = () => resolve(res._result ?? res.result);
        tx.onerror = () => reject(tx.error);
        if (res && typeof res.onsuccess !== 'undefined') {
          res.onsuccess = () => {
            res._result = res.result;
          };
        }
      })
  );
}

export async function getMeta(key, fallback = null) {
  try {
    const row = await idbTx(STORE_META, 'readonly', (s) => s.get(key));
    return row ? row.value : fallback;
  } catch {
    return fallback;
  }
}

export async function setMeta(key, value) {
  return idbTx(STORE_META, 'readwrite', (s) => s.put({ key, value }));
}

export async function getAllLocalTracks() {
  try {
    const rows = await idbTx(STORE_TRACKS, 'readonly', (s) => s.getAll());
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export async function saveLocalTrack(trackRecord) {
  return idbTx(STORE_TRACKS, 'readwrite', (s) => s.put(trackRecord));
}

export async function deleteLocalTrack(id) {
  return idbTx(STORE_TRACKS, 'readwrite', (s) => s.delete(id));
}

export async function clearAllLocalTracks() {
  return idbTx(STORE_TRACKS, 'readwrite', (s) => s.clear());
}

/**
 * Lightweight ID3v2 / filename metadata extractor (runs completely offline, zero dependencies).
 */
export async function parseAudioFile(file) {
  const baseName = file.name.replace(/\.[^.]+$/, '');
  let title = baseName;
  let artist = '本地音频';
  let album = '';
  let artworkDataUrl = '';

  // Support "Artist - Title" filename convention as smart fallback
  const dashIdx = baseName.indexOf(' - ');
  if (dashIdx > 0 && dashIdx < baseName.length - 3) {
    artist = baseName.slice(0, dashIdx).trim();
    title = baseName.slice(dashIdx + 3).trim();
  }

  try {
    const headSlice = await file.slice(0, Math.min(file.size, 512 * 1024)).arrayBuffer();
    const bytes = new Uint8Array(headSlice);
    if (bytes.length > 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
      const parsed = parseID3v2(bytes);
      if (parsed.title) title = parsed.title;
      if (parsed.artist) artist = parsed.artist;
      if (parsed.album) album = parsed.album;
      if (parsed.artworkDataUrl) artworkDataUrl = parsed.artworkDataUrl;
    }
  } catch {
    // Fallback to filename metadata silently
  }

  const id = `local_${file.name}_${file.size}_${file.lastModified}`;
  return {
    id,
    title,
    artist,
    album,
    artwork: artworkDataUrl,
    source: 'local',
    mimeType: file.type || 'audio/mpeg',
    fileSize: file.size,
    addedAt: Date.now(),
    blob: file
  };
}

function readSynchsafe(b, offset) {
  return (
    ((b[offset] & 0x7f) << 21) |
    ((b[offset + 1] & 0x7f) << 14) |
    ((b[offset + 2] & 0x7f) << 7) |
    (b[offset + 3] & 0x7f)
  );
}

function decodeID3Text(bytes, encoding) {
  if (!bytes || bytes.length === 0) return '';
  let charset = 'utf-8';
  let start = 0;
  if (encoding === 0) charset = 'iso-8859-1';
  else if (encoding === 1) {
    charset = 'utf-16';
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) charset = 'utf-16le';
    else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) charset = 'utf-16be';
  } else if (encoding === 2) charset = 'utf-16be';
  else if (encoding === 3) charset = 'utf-8';

  try {
    const dec = new TextDecoder(charset);
    return dec.decode(bytes.subarray(start)).replace(/\0+$/g, '').trim();
  } catch {
    return new TextDecoder('utf-8').decode(bytes).replace(/\0+$/g, '').trim();
  }
}

function parseID3v2(bytes) {
  const version = bytes[3];
  const tagSize = readSynchsafe(bytes, 6);
  const limit = Math.min(bytes.length, 10 + tagSize);
  let pos = 10;
  const out = { title: '', artist: '', album: '', artworkDataUrl: '' };

  if (version < 3 || version > 4) return out;

  while (pos + 10 < limit) {
    const frameId = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    if (!/^[A-Z0-9]{4}$/.test(frameId)) break;

    const frameSize =
      version === 4
        ? readSynchsafe(bytes, pos + 4)
        : (bytes[pos + 4] << 24) | (bytes[pos + 5] << 16) | (bytes[pos + 6] << 8) | bytes[pos + 7];

    pos += 10;
    if (frameSize <= 0 || pos + frameSize > limit) break;

    const payload = bytes.subarray(pos, pos + frameSize);
    pos += frameSize;

    if (frameId === 'TIT2' && payload.length > 1) {
      out.title = decodeID3Text(payload.subarray(1), payload[0]);
    } else if (frameId === 'TPE1' && payload.length > 1) {
      out.artist = decodeID3Text(payload.subarray(1), payload[0]);
    } else if (frameId === 'TALB' && payload.length > 1) {
      out.album = decodeID3Text(payload.subarray(1), payload[0]);
    } else if (frameId === 'APIC' && payload.length > 4 && !out.artworkDataUrl) {
      const encoding = payload[0];
      let idx = 1;
      while (idx < payload.length && payload[idx] !== 0) idx++;
      const mime = String.fromCharCode(...payload.subarray(1, idx)) || 'image/jpeg';
      idx++; // skip null
      idx++; // skip picture type
      if (encoding === 1 || encoding === 2) {
        while (idx + 1 < payload.length && !(payload[idx] === 0 && payload[idx + 1] === 0)) idx += 2;
        idx += 2;
      } else {
        while (idx < payload.length && payload[idx] !== 0) idx++;
        idx++;
      }
      if (idx < payload.length) {
        const imgBytes = payload.subarray(idx);
        out.artworkDataUrl = bytesToDataUrl(imgBytes, mime);
      }
    }
  }
  return out;
}

function bytesToDataUrl(u8, mime) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < u8.length; i += chunk) {
    binary += String.fromCharCode(...u8.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}
