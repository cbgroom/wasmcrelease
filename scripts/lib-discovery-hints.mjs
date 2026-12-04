import assert from 'node:assert/strict';

export const discoveryHintsPath = 'libspec/discovery-hints.json';

export function readDiscoveryHints(bytes) {
  const data = JSON.parse(bytes);
  assert.ok(data && typeof data === 'object' && !Array.isArray(data), 'invalid discovery hints');
  for (const [route, hint] of Object.entries(data)) {
    assert.ok(typeof hint === 'string' && hint.trim() === hint && hint.length, 'invalid discovery hint: ' + route);
  }
  return new Map(Object.entries(data));
}

export function describeDiscoveryRoute(hints, route, baseDescription) {
  const hint = hints.get(route);
  const description = hint === undefined ? baseDescription : hint + ' ' + baseDescription;
  assert.ok(Buffer.byteLength(description) <= 4096, 'search description exceeds index contract: ' + route);
  hints.delete(route);
  return description;
}

export function assertDiscoveryHintsConsumed(hints) {
  assert.equal(hints.size, 0, 'discovery hint without an exported WIT route: ' + [...hints.keys()].join(', '));
}
