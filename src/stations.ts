export interface Station {
  stationuuid: string;
  name: string;
  url_resolved: string;
  country: string;
  bitrate: number;
  tags: string;
  favicon?: string;
  hls?: boolean;
}

export interface Country {
  name: string;
  iso_3166_1: string;
  stationcount: number;
}

const STATION_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseStation(value: unknown): Station | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { stationuuid, name, url_resolved, country, bitrate, tags } = value;
  if (
    typeof stationuuid !== 'string' ||
    !STATION_UUID_PATTERN.test(stationuuid) ||
    typeof name !== 'string' ||
    !name.trim() ||
    name.length > 200 ||
    typeof url_resolved !== 'string' ||
    url_resolved.length > 2048
  ) {
    return undefined;
  }

  let streamUrl: URL;
  try {
    streamUrl = new URL(url_resolved);
  } catch {
    return undefined;
  }

  if (streamUrl.protocol !== 'https:' || streamUrl.username || streamUrl.password) {
    return undefined;
  }

  let favicon: string | undefined;
  if (typeof value.favicon === 'string' && value.favicon.length <= 2048) {
    try {
      const faviconUrl = new URL(value.favicon);
      if (faviconUrl.protocol === 'https:' && !faviconUrl.username && !faviconUrl.password) {
        favicon = faviconUrl.toString();
      }
    } catch {
      // Missing or malformed station artwork is optional; playback can continue without it.
    }
  }

  return {
    stationuuid,
    name: name.trim(),
    url_resolved: streamUrl.toString(),
    country: typeof country === 'string' ? country.slice(0, 100) : '',
    bitrate: typeof bitrate === 'number' && Number.isFinite(bitrate) && bitrate >= 0 ? bitrate : 0,
    tags: typeof tags === 'string' ? tags.slice(0, 500) : '',
    ...(favicon ? { favicon } : {}),
    ...(value.hls === 1 || value.hls === true ? { hls: true } : {}),
  };
}

export function parseStations(value: unknown): Station[] {
  if (!Array.isArray(value)) {
    throw new Error('EXT Radio returned an invalid station list.');
  }

  return value.map(parseStation).filter((station): station is Station => station !== undefined);
}

export function parseCountries(value: unknown): Country[] {
  if (!Array.isArray(value)) {
    throw new Error('EXT Radio returned an invalid country list.');
  }

  return value.filter((country): country is Country => {
    if (!isRecord(country)) {
      return false;
    }

    return (
      typeof country.name === 'string' &&
      country.name.length <= 100 &&
      typeof country.iso_3166_1 === 'string' &&
      /^[A-Z]{2}$/.test(country.iso_3166_1) &&
      typeof country.stationcount === 'number' &&
      Number.isFinite(country.stationcount) &&
      country.stationcount >= 0
    );
  });
}
