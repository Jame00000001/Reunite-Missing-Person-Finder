import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPosterEmail,
  getEmailQueueDocumentId,
  getNearbyProfiles,
  getValidCoordinates,
  isDeliverableEmail,
} from './notificationHelpers.ts';

test('coordinate validation rejects missing values instead of coercing them to zero', () => {
  assert.equal(getValidCoordinates(null, null), null);
  assert.equal(getValidCoordinates('23.7', '90.4'), null);
  assert.deepEqual(getValidCoordinates(0, 0), { latitude: 0, longitude: 0 });
  assert.equal(getValidCoordinates(91, 0), null);
});

test('nearby selection includes enabled and unspecified profiles across account types', () => {
  const profiles = [
    { id: 'demo-user', accountType: 'demo', latitude: 0.01, longitude: 0, notificationsEnabled: true },
    { id: 'email-user', accountType: 'email', latitude: 0.02, longitude: 0 },
    { id: 'disabled-user', accountType: 'email', latitude: 0.01, longitude: 0, notificationsEnabled: false },
    { id: 'no-location', accountType: 'google', latitude: null, longitude: null },
    { id: 'far-away', accountType: 'google', latitude: 0.1, longitude: 0 },
  ];

  const recipients = getNearbyProfiles(profiles, { latitude: 0, longitude: 0 }, 5);
  assert.deepEqual(recipients.map(({ profile }) => profile.id), ['demo-user', 'email-user']);
});

test('poster email embeds uploaded photos and escapes report content', () => {
  const poster = buildPosterEmail({
    id: 'report-1',
    name: '<script>alert(1)</script>',
    age: 12,
    gender: 'Other',
    location: 'Main Street & 2nd Ave',
    reportDate: '2026-12-01',
    reportTime: '4:30 PM',
    clothingDescription: 'Blue jacket',
    additionalInfo: '',
    contactPhone: '+1 555 0100',
    photoUrl: 'data:image/jpeg;base64,ZmFrZS1pbWFnZQ==',
  });

  assert.match(poster.html, /cid:missing-person-photo/);
  assert.match(poster.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(poster.html, /Main Street &amp; 2nd Ave/);
  assert.match(poster.text, /Last seen: Main Street & 2nd Ave · 2026-12-01 · 4:30 PM/);
  assert.equal(poster.attachments?.[0].content, 'ZmFrZS1pbWFnZQ==');
});

test('email queue IDs are deterministic and reserved test addresses are not deliverable', () => {
  assert.equal(getEmailQueueDocumentId('report-1', 'user-1'), 'report-1_user-1');
  assert.equal(isDeliverableEmail('neighbor@example.org'), false);
  assert.equal(isDeliverableEmail('neighbor@reunite.test'), false);
  assert.equal(isDeliverableEmail('neighbor@reunite.org'), true);
});
