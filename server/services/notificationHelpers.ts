export interface ValidCoordinates {
  latitude: number;
  longitude: number;
}

export interface NotificationProfile {
  id: string;
  latitude?: unknown;
  longitude?: unknown;
  notificationsEnabled?: unknown;
}

export interface ReportPosterDetails {
  id: string;
  name: string;
  age: number | null;
  gender: string;
  location: string;
  reportDate: string;
  reportTime: string;
  clothingDescription: string;
  additionalInfo: string;
  contactPhone: string;
  photoUrl: string;
}

export function getValidCoordinates(
  latitude: unknown,
  longitude: unknown,
): ValidCoordinates | null {
  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return { latitude, longitude };
}

export function distanceKm(
  latitude1: number,
  longitude1: number,
  latitude2: number,
  longitude2: number,
): number {
  const radians = (value: number) => (value * Math.PI) / 180;
  const deltaLatitude = radians(latitude2 - latitude1);
  const deltaLongitude = radians(longitude2 - longitude1);
  const haversine =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(radians(latitude1)) *
      Math.cos(radians(latitude2)) *
      Math.sin(deltaLongitude / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function getNearbyProfiles<T extends NotificationProfile>(
  profiles: T[],
  origin: ValidCoordinates,
  radiusKm: number,
): Array<{ profile: T; distanceKm: number }> {
  return profiles.flatMap((profile) => {
    const coordinates = getValidCoordinates(profile.latitude, profile.longitude);
    if (!coordinates || profile.notificationsEnabled === false) return [];

    const distance = distanceKm(
      origin.latitude,
      origin.longitude,
      coordinates.latitude,
      coordinates.longitude,
    );
    return distance <= radiusKm
      ? [{ profile, distanceKm: Math.round(distance * 10) / 10 }]
      : [];
  });
}

export function isDeliverableEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const email = value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  const domain = email.slice(email.lastIndexOf('@') + 1).toLowerCase();
  return (
    !domain.endsWith('.test') &&
    !domain.endsWith('.invalid') &&
    !domain.endsWith('.localhost') &&
    !['example.com', 'example.net', 'example.org'].includes(domain)
  );
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}

function getPhotoContent(photoUrl: string): {
  source: string;
  attachment?: { filename: string; content: string; encoding: 'base64'; contentType: string; cid: string };
} {
  const dataUrl = photoUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([a-zA-Z0-9+/=\s]+)$/i);
  if (dataUrl) {
    const contentType = dataUrl[1].toLowerCase();
    const extension = contentType.split('/')[1] === 'jpeg' ? 'jpg' : contentType.split('/')[1];
    return {
      source: 'cid:missing-person-photo',
      attachment: {
        filename: `missing-person.${extension}`,
        content: dataUrl[2].replace(/\s/g, ''),
        encoding: 'base64',
        contentType,
        cid: 'missing-person-photo',
      },
    };
  }

  const externalUrl = new URL(photoUrl);
  if (externalUrl.protocol !== 'https:') {
    throw new Error('The report photo must use HTTPS or be an uploaded image.');
  }
  return { source: externalUrl.href };
}

export function buildPosterEmail(details: ReportPosterDetails): {
  subject: string;
  text: string;
  html: string;
  attachments?: Array<{ filename: string; content: string; encoding: 'base64'; contentType: string; cid: string }>;
} {
  const personName = details.name.trim() || 'Missing person';
  const photo = getPhotoContent(details.photoUrl);
  const ageGender = [
    details.age === null ? '' : `${details.age} years old`,
    details.gender,
  ].filter(Boolean).join(' · ');
  const lastSeen = [
    details.location,
    details.reportDate,
    details.reportTime,
  ].filter(Boolean).join(' · ');
  const description = [
    details.clothingDescription ? `Clothing: ${details.clothingDescription}` : '',
    details.additionalInfo,
  ].filter(Boolean);

  const escapedName = escapeHtml(personName);
  const escapedPhotoSource = escapeAttribute(photo.source);
  const escapedAgeGender = escapeHtml(ageGender || 'Age and gender not provided');
  const escapedLocation = escapeHtml(lastSeen || 'Last-seen details unavailable');
  const escapedPhone = escapeHtml(details.contactPhone);
  const escapedDescription = description.map(escapeHtml);

  const text = [
    `MISSING PERSON: ${personName}`,
    ageGender,
    `Last seen: ${lastSeen || 'Details unavailable'}`,
    ...description,
    `Contact: ${details.contactPhone}`,
    `Report ID: ${details.id}`,
  ].filter(Boolean).join('\n');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
    <main style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden">
      <header style="padding:24px;background:#9f1239;color:#ffffff;text-align:center">
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:2px">COMMUNITY ALERT</p>
        <h1 style="margin:0;font-size:30px;line-height:1.15">MISSING PERSON</h1>
      </header>
      <section style="padding:24px">
        <img src="${escapedPhotoSource}" alt="Photo of ${escapedName}" style="display:block;width:100%;max-width:360px;max-height:420px;object-fit:cover;margin:0 auto 22px;border-radius:14px;background:#e2e8f0">
        <h2 style="margin:0 0 6px;text-align:center;font-size:26px">${escapedName}</h2>
        <p style="margin:0 0 22px;text-align:center;color:#475569;font-size:15px">${escapedAgeGender}</p>
        <div style="padding:16px;background:#fff1f2;border-left:4px solid #e11d48;border-radius:10px">
          <strong style="display:block;margin-bottom:6px;color:#9f1239;font-size:12px;letter-spacing:.5px">LAST SEEN</strong>
          <span style="font-size:15px;line-height:1.5">${escapedLocation}</span>
        </div>
        ${escapedDescription.map((line) => `<p style="margin:16px 0 0;color:#334155;font-size:14px;line-height:1.6">${line}</p>`).join('')}
        <div style="margin-top:22px;padding:18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px">
          <strong style="display:block;margin-bottom:6px;font-size:12px;color:#475569">PLEASE CONTACT</strong>
          <a href="tel:${escapeAttribute(details.contactPhone)}" style="color:#1d4ed8;font-size:20px;font-weight:700">${escapedPhone}</a>
          <p style="margin:10px 0 0;color:#64748b;font-size:12px">Report ID: ${escapeHtml(details.id)}</p>
        </div>
        <p style="margin:20px 0 0;color:#64748b;font-size:12px;line-height:1.5">If you have information, contact the listed person or your local emergency services. Please do not approach anyone if it may be unsafe.</p>
      </section>
      <footer style="padding:16px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;text-align:center;font-size:12px">Reunite · Community-powered missing-person alerts</footer>
    </main>
  </body>
</html>`;

  return {
    subject: `Missing person alert: ${personName}`,
    text,
    html,
    ...(photo.attachment ? { attachments: [photo.attachment] } : {}),
  };
}

export function getEmailQueueDocumentId(reportId: string, userId: string): string {
  return `${encodeURIComponent(reportId)}_${encodeURIComponent(userId)}`;
}
