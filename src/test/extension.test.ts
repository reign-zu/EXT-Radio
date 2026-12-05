import * as assert from 'assert';
import { parseCountries, parseStation, parseStations } from '../stations';

const validStation = {
  stationuuid: '12345678-1234-1234-1234-123456789abc',
  name: ' Test Radio ',
  url_resolved: 'https://radio.example/stream',
  country: 'Testland',
  bitrate: 128,
  tags: 'jazz',
};

suite('Radio data validation', () => {
  test('accepts and normalizes a secure station', () => {
    assert.deepStrictEqual(parseStation(validStation), {
      ...validStation,
      name: 'Test Radio',
      url_resolved: 'https://radio.example/stream',
    });
  });

  test('rejects insecure, credentialed, malformed, and invalid-UUID stream URLs', () => {
    assert.strictEqual(parseStation({ ...validStation, url_resolved: 'http://radio.example/stream' }), undefined);
    assert.strictEqual(parseStation({ ...validStation, url_resolved: 'https://user:pass@radio.example/stream' }), undefined);
    assert.strictEqual(parseStation({ ...validStation, url_resolved: 'not a URL' }), undefined);
    assert.strictEqual(parseStation({ ...validStation, stationuuid: 'invalid' }), undefined);
  });

  test('filters unsafe entries from station lists and rejects malformed payloads', () => {
    assert.deepStrictEqual(parseStations([validStation, { ...validStation, url_resolved: 'http://radio.example' }]), [
      parseStation(validStation),
    ]);
    assert.throws(() => parseStations({}), /invalid station list/);
  });

  test('accepts only well-formed country entries', () => {
    assert.deepStrictEqual(
      parseCountries([{ name: 'Testland', iso_3166_1: 'TL', stationcount: 2 }, { name: 'Bad', iso_3166_1: 'bad', stationcount: 1 }]),
      [{ name: 'Testland', iso_3166_1: 'TL', stationcount: 2 }]
    );
    assert.throws(() => parseCountries(null), /invalid country list/);
  });
});
