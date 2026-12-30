import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { createVoiceIceConfig } from './voiceIceConfig.ts';

test('voice ICE config uses STUN when TURN is not configured', () => {
  const config = createVoiceIceConfig({}, 1_800_000_000_000);
  assert.equal(config.turnConfigured, false);
  assert.deepEqual(config.iceServers, [{ urls: 'stun:stun.l.google.com:19302' }]);
});

test('voice ICE config issues temporary coturn REST credentials', () => {
  const now = 1_800_000_000_000;
  const config = createVoiceIceConfig(
    {
      TURN_URLS: 'turn:relay.example:3478,turns:relay.example:5349',
      TURN_SHARED_SECRET: 'server-only-secret',
    },
    now
  );
  const turn = config.iceServers[1];
  const username = turn.username ?? '';
  const [expiresAt] = username.split(':');
  const expectedCredential = createHmac('sha1', 'server-only-secret').update(username).digest('base64');

  assert.equal(config.turnConfigured, true);
  assert.deepEqual(turn.urls, ['turn:relay.example:3478', 'turns:relay.example:5349']);
  assert.equal(Number(expiresAt), Math.floor(now / 1000) + 43200);
  assert.equal(turn.credential, expectedCredential);
});

test('voice ICE config rejects incomplete or invalid TURN settings', () => {
  assert.throws(() => createVoiceIceConfig({ TURN_URLS: 'turn:relay.example:3478' }));
  assert.throws(() => createVoiceIceConfig({
    TURN_URLS: 'https://relay.example',
    TURN_SHARED_SECRET: 'server-only-secret',
  }));
});
