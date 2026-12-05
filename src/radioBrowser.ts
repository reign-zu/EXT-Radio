const API_ORIGIN = 'https://de1.api.radio-browser.info';
const USER_AGENT = 'web-radio-vscode/0.0.1';
const REQUEST_TIMEOUT_MS = 20_000;
const RETRY_DELAY_MS = 500;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const MAX_ATTEMPTS = 2;

async function fetchResponse(path: string): Promise<Response> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(API_ORIGIN + path, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const retryableStatus = response.status === 429 || response.status >= 500;
      if (!retryableStatus || attempt === MAX_ATTEMPTS - 1) return response;
      // Release the unused body before retrying so its connection can be reused.
      await response.body?.cancel().catch(() => undefined);
    } catch (error) {
      const retryableError = error instanceof TypeError ||
        (error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name));
      if (!retryableError || attempt === MAX_ATTEMPTS - 1) {
        if (error instanceof TypeError) {
          throw new Error('EXT Radio could not be reached. Check your connection and try again.');
        }
        throw error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  }
  throw new Error('EXT Radio could not be reached. Check your connection and try again.');
}

export async function fetchRadioData(path: string): Promise<unknown> {
  const response = await fetchResponse(path);
  if (!response.ok) throw new Error(`EXT Radio request failed (${response.status}).`);

  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_RESPONSE_BYTES) {
    throw new Error('EXT Radio response exceeded the size limit.');
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('EXT Radio returned an empty response.');

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error('EXT Radio response exceeded the size limit.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}

export function stationQuery(filters: Record<string, string>): string {
  const params = new URLSearchParams({
    limit: '50',
    hidebroken: 'true',
    order: 'clickcount',
    reverse: 'true',
    is_https: 'true',
    ...filters,
  });
  return `/json/stations/search?${params.toString()}`;
}
