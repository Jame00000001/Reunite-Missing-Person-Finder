import 'dotenv/config';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { adminApp } from '../server/middleware/auth.ts';
import firebaseConfig from '../firebase-applet-config.json';

const demoPassword = process.env.DEMO_USER_PASSWORD;
if (!demoPassword || demoPassword.length < 6) {
  throw new Error('Add DEMO_USER_PASSWORD="your-demo-only-password" to .env (minimum 6 characters), then rerun npm run seed:demo-users.');
}

const adminAuth = getAuth(adminApp);
const firestore = getFirestore(
  adminApp,
  process.env.FIRESTORE_DATABASE_ID || firebaseConfig.firestoreDatabaseId || '(default)'
);

function readCoordinate(name: string, minimum: number, maximum: number): number {
  const value = Number(process.env[name]);
  if (!process.env[name] || !Number.isFinite(value) || value < minimum || value > maximum) {
    throw new Error(`Set ${name} to a valid coordinate between ${minimum} and ${maximum} before seeding demo users.`);
  }
  return value;
}

const center = {
  latitude: readCoordinate('DEMO_CENTER_LATITUDE', -89.9, 89.9),
  longitude: readCoordinate('DEMO_CENTER_LONGITUDE', -180, 180),
};
const demoLocations = Array.from({ length: 20 }, (_, index) => {
  const angle = index * 2.399963229728653;
  const radiusKm = 1 + (index % 8);
  const northKm = Math.sin(angle) * radiusKm;
  const eastKm = Math.cos(angle) * radiusKm;
  const longitude = center.longitude + eastKm / (111 * Math.cos((center.latitude * Math.PI) / 180));
  return {
    latitude: center.latitude + northKm / 111,
    longitude: ((longitude + 180) % 360 + 360) % 360 - 180,
  };
});

async function getOrCreateDemoUser(index: number) {
  const sequence = String(index + 1).padStart(2, '0');
  const email = `demo.neighbor${sequence}@reunite.test`;
  let authUser;

  try {
    authUser = await adminAuth.getUserByEmail(email);
  } catch (error: any) {
    if (error?.code !== 'auth/user-not-found') throw error;
    authUser = await adminAuth.createUser({
      email,
      password: demoPassword,
      displayName: `Demo Neighbor ${sequence}`,
      emailVerified: true,
    });
  }

  const location = demoLocations[index];
  const profileRef = firestore.collection('users').doc(authUser.uid);
  const existingProfile = await profileRef.get();
  await profileRef.set({
    uid: authUser.uid,
    name: authUser.displayName || `Demo Neighbor ${sequence}`,
    email,
    phone: '',
    role: 'user',
    latitude: location.latitude,
    longitude: location.longitude,
    locationLabel: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
    notificationsEnabled: true,
    locationUpdatedAt: FieldValue.serverTimestamp(),
    ...(existingProfile.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  return email;
}

const seededEmails = await Promise.all(
  Array.from({ length: 20 }, (_, index) => getOrCreateDemoUser(index))
);

console.log(`Seeded ${seededEmails.length} Firebase demo users around the configured test coordinates.`);
console.log(`All demo accounts use the DEMO_USER_PASSWORD value supplied for this run.`);
console.log('Demo accounts receive in-app alerts. Sign in and enable browser push on a device to test background delivery.');
