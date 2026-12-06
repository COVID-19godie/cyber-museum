/**
 * Curated period-appropriate Creative Commons & Public Domain records for all 5 retro devices.
 * 3 iconic tracks per device (15 total), hosted on Wikimedia Commons (CORS-enabled),
 * with synthesized melodic WAV fallback if offline.
 */

function escapeXml(s) {
  return String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

function makeSleeveDataUrl(title, artist, eraLabel, c1, c2, accent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="512" height="512" fill="url(#g)"/>
    <circle cx="256" cy="220" r="140" fill="none" stroke="${accent}" stroke-width="5" opacity="0.6"/>
    <circle cx="256" cy="220" r="90" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.28"/>
    <circle cx="256" cy="220" r="22" fill="${accent}"/>
    <text x="38" y="54" fill="${accent}" font-family="monospace" font-size="20" font-weight="700" letter-spacing="2">${escapeXml(eraLabel)}</text>
    <rect x="30" y="382" width="452" height="100" rx="12" fill="rgba(0,0,0,0.58)"/>
    <text x="50" y="424" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="800">${escapeXml(title)}</text>
    <text x="50" y="460" fill="${accent}" font-family="system-ui,-apple-system,sans-serif" font-size="19" font-weight="600">${escapeXml(artist)}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function synthesizeMelodicWavBlob(notesHz, tempoMs = 360, waveType = 'warm') {
  const sampleRate = 22050;
  const totalSec = 10;
  const totalSamples = sampleRate * totalSec;
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  const samplesPerNote = Math.floor((sampleRate * tempoMs) / 1000);
  for (let i = 0; i < totalSamples; i++) {
    const noteIdx = Math.floor(i / samplesPerNote) % notesHz.length;
    const localIdx = i % samplesPerNote;
    const freq = notesHz[noteIdx];
    const t = i / sampleRate;
    const env = Math.min(1, localIdx / 400) * Math.exp((-localIdx / samplesPerNote) * 2.2);

    let sample = 0;
    if (waveType === 'warm') {
      sample = Math.sin(2 * Math.PI * freq * t) * 0.65 + Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.35;
    } else if (waveType === 'jazz') {
      sample = Math.sin(2 * Math.PI * freq * t) * 0.5 + Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.25 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.15;
    } else if (waveType === 'synth') {
      const saw = 2 * ((freq * t) - Math.floor(0.5 + freq * t));
      sample = saw * 0.32 + Math.sin(2 * Math.PI * freq * t) * 0.52;
    } else {
      sample = Math.tanh(Math.sin(2 * Math.PI * freq * t) * 1.8) * 0.65;
    }

    const fadeEnd = i > totalSamples - 2000 ? (totalSamples - i) / 2000 : 1;
    const val = Math.max(-1, Math.min(1, sample * env * fadeEnd * 0.42));
    view.setInt16(44 + i * 2, Math.floor(val * 32767), true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

const CURATED_BY_MODE = {
  // 1960s 桌面收音机：经典爵士钢琴与早期广播金曲 (PD / CC)
  radio: [
    {
      id: 'radio-1',
      mode: 'radio',
      title: 'The Entertainer (1902)',
      artist: 'Scott Joplin',
      album: '1960s FM Ragtime Broadcast',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/The_Entertainer_-_Scott_Joplin.ogg',
      colors: ['#3b2618', '#1a100a', '#f59e0b'],
      notes: [293.66, 329.63, 261.63, 220.0, 246.94, 261.63, 329.63, 293.66],
      wave: 'jazz',
    },
    {
      id: 'radio-2',
      mode: 'radio',
      title: 'Maple Leaf Rag',
      artist: 'Scott Joplin',
      album: 'Classic AM Swing Hour',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/09/Scott_Joplin_-_Maple_Leaf_Rag.ogg',
      colors: ['#2b2d42', '#12131c', '#fb923c'],
      notes: [349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 293.66],
      wave: 'jazz',
    },
    {
      id: 'radio-3',
      mode: 'radio',
      title: 'Midnight Jazz Piano',
      artist: 'Wikimedia Jazz Archive',
      album: 'FM 98.5 Late Night',
      license: 'CC-BY-SA',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/75/Jazz_Piano.ogg',
      colors: ['#1d3557', '#0b1626', '#93c5fd'],
      notes: [261.63, 311.13, 349.23, 392.0, 466.16, 392.0, 349.23, 311.13],
      wave: 'jazz',
    },
  ],

  // 1970s 黑胶唱机：Hi-Fi 殿堂级钢琴与印象派名盘 (PD / CC)
  vinyl: [
    {
      id: 'vinyl-1',
      mode: 'vinyl',
      title: 'Clair de lune',
      artist: 'Claude Debussy',
      album: 'Suite bergamasque (LP)',
      license: 'CC-BY-SA 3.0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Clair_de_lune_%28Claude_Debussy%29_Suite_bergamasque.ogg',
      colors: ['#182b3a', '#0d161f', '#7aa2c4'],
      notes: [349.23, 440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 329.63],
      wave: 'warm',
    },
    {
      id: 'vinyl-2',
      mode: 'vinyl',
      title: 'Nocturne Op. 9 No. 2',
      artist: 'Frédéric Chopin',
      album: 'Nocturnes Hi-Fi Pressing',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Nocturne_in_E_flat_major%2C_Op._9_no._2.mp3',
      colors: ['#2c1e34', '#16111c', '#c08497'],
      notes: [311.13, 466.16, 440.0, 466.16, 523.25, 466.16, 392.0, 349.23],
      wave: 'warm',
    },
    {
      id: 'vinyl-3',
      mode: 'vinyl',
      title: 'Moonlight Sonata (I)',
      artist: 'Ludwig van Beethoven',
      album: 'Analog Master 33⅓ RPM',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Beethoven_Moonlight_1st_movement.ogg',
      colors: ['#1f2937', '#0b0f17', '#d4a373'],
      notes: [277.18, 329.63, 415.30, 277.18, 329.63, 415.30, 293.66, 369.99],
      wave: 'warm',
    },
  ],

  // 1980s 磁带随身听：合成器浪潮、8-Bit 与复古磁带 (CC)
  cassette: [
    {
      id: 'cassette-1',
      mode: 'cassette',
      title: 'I Am a Robot (Synthwave)',
      artist: 'Alexi Action',
      album: '1984 Neon Chrome Tape',
      license: 'CC-BY 4.0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/17/Alexi_Action_-_I_Am_a_Robot_%28Dark_Synthwave%29.ogg',
      colors: ['#311042', '#14051c', '#f472b6'],
      notes: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66],
      wave: 'synth',
    },
    {
      id: 'cassette-2',
      mode: 'cassette',
      title: 'Slay The Evil (8-Bit)',
      artist: 'Retro GameDev Archive',
      album: 'Arcade Cassette C60',
      license: 'CC0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/aa/8-bit_Music_for_GameDev_-_01._Slay_The_Evil.opus',
      colors: ['#143642', '#08181f', '#38bdf8'],
      notes: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0],
      wave: 'synth',
    },
    {
      id: 'cassette-3',
      mode: 'cassette',
      title: 'Gymnopédie No. 1',
      artist: 'Erik Satie',
      album: 'Late Night Walkman Tape',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Gymnopedie_No._1..ogg',
      colors: ['#2b2118', '#140e09', '#e6b89c'],
      notes: [392.0, 493.88, 440.0, 369.99, 329.63, 293.66, 369.99, 392.0],
      wave: 'warm',
    },
  ],

  // 1990s CD 随身听：数字发烧古典名曲 (PD / CC-BY)
  cd: [
    {
      id: 'cd-1',
      mode: 'cd',
      title: 'Four Seasons: Spring',
      artist: 'Antonio Vivaldi',
      album: '90s DDD Digital Master',
      license: 'CC-BY-SA 3.0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga',
      colors: ['#0f3d3e', '#071c1d', '#34d399'],
      notes: [329.63, 415.30, 415.30, 415.30, 369.99, 329.63, 493.88, 440.0],
      wave: 'jazz',
    },
    {
      id: 'cd-2',
      mode: 'cd',
      title: 'Eine kleine Nachtmusik',
      artist: 'W.A. Mozart',
      album: 'Discman Reference CD',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg',
      colors: ['#1e3a5f', '#0b1829', '#60a5fa'],
      notes: [392.0, 293.66, 392.0, 293.66, 392.0, 493.88, 587.33, 523.25],
      wave: 'jazz',
    },
    {
      id: 'cd-3',
      mode: 'cd',
      title: 'Canon in D Major',
      artist: 'Johann Pachelbel / MacLeod',
      album: 'Silver Compact Disc',
      license: 'CC-BY 3.0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Canon_in_D_Major_%28ISRC_USUAN1100301%29.mp3',
      colors: ['#312e81', '#15133b', '#a5b4fc'],
      notes: [369.99, 329.63, 293.66, 277.18, 246.94, 220.0, 246.94, 277.18],
      wave: 'warm',
    },
  ],

  // 2000s iPod Classic：Lo-Fi 节拍、独立电子与数字时代名曲 (CC)
  ipod: [
    {
      id: 'ipod-1',
      mode: 'ipod',
      title: '2000s Lo-Fi Beat',
      artist: 'PetroVenus',
      album: 'iPod Click Wheel Mix',
      license: 'CC-BY 4.0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Lo-fi_by_PetroVenus.mp3',
      colors: ['#1e293b', '#0f172a', '#38bdf8'],
      notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66],
      wave: 'synth',
    },
    {
      id: 'ipod-2',
      mode: 'ipod',
      title: 'Indie Lo-Fi Chill',
      artist: 'Caden Currie',
      album: 'iPod 2005 Playlist',
      license: 'CC-BY-SA 4.0',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/57/Lofi_by_Caden_Currie.mp3',
      colors: ['#27272a', '#18181b', '#a78bfa'],
      notes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
      wave: 'warm',
    },
    {
      id: 'ipod-3',
      mode: 'ipod',
      title: 'Air on the G String',
      artist: 'J.S. Bach (USAF Strings)',
      album: 'Lossless AAC Collection',
      license: 'Public Domain',
      streamUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/55/Air.ogg',
      colors: ['#3f3f46', '#18181b', '#fbbf24'],
      notes: [369.99, 392.0, 329.63, 293.66, 246.94, 220.0, 246.94, 293.66],
      wave: 'warm',
    },
  ],
};

export function createCuratedRecordsForMode(mode) {
  const list = CURATED_BY_MODE[mode] || CURATED_BY_MODE.vinyl;
  return list.map((item) => ({
    id: item.id,
    mode: item.mode,
    title: item.title,
    artist: item.artist,
    album: `${item.album} · ${item.license}`,
    source: 'curated',
    streamUrl: item.streamUrl,
    artwork: makeSleeveDataUrl(item.title, item.artist, item.license.toUpperCase(), ...item.colors),
    fallbackBlob: synthesizeMelodicWavBlob(item.notes, 380, item.wave),
  }));
}

export function createBuiltInDemoRecords() {
  return createCuratedRecordsForMode('vinyl');
}
