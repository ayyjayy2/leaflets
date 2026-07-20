import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadSeed } from './seed';
import { AppData, Plant, User } from './types';
import { Backend, Session } from './backend';

/**
 * Offline, no-config backend. Auth + per-user data live in AsyncStorage; a new
 * account is seeded with the starter collection. Stands in for the cloud until
 * Firebase is configured.
 */

const K_USERS = 'leaflets:auth:users';
const K_CURRENT = 'leaflets:auth:current';
const dataKey = (uid: string) => `leaflets:data:${uid}`;

interface StoredUser extends User {
  password: string;
}

function stripPw(u: StoredUser): User {
  return { id: u.id, username: u.username, email: u.email };
}
async function readUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(K_USERS);
  return raw ? (JSON.parse(raw) as StoredUser[]) : [];
}
async function writeUsers(users: StoredUser[]) {
  await AsyncStorage.setItem(K_USERS, JSON.stringify(users));
}
async function readData(uid: string): Promise<AppData | null> {
  const raw = await AsyncStorage.getItem(dataKey(uid));
  return raw ? (JSON.parse(raw) as AppData) : null;
}

export const localBackend: Backend = {
  isCloud: false,

  async restore(): Promise<Session | null> {
    const currentId = await AsyncStorage.getItem(K_CURRENT);
    if (!currentId) return null;
    const users = await readUsers();
    const u = users.find((x) => x.id === currentId);
    if (!u) return null;
    const data = (await readData(u.id)) ?? loadSeed();
    return { user: stripPw(u), data };
  },

  async signUp(username, email, password): Promise<Session> {
    const uname = username.trim();
    const mail = email.trim().toLowerCase();
    validate(uname, mail, password);

    const users = await readUsers();
    if (users.some((u) => u.username.toLowerCase() === uname.toLowerCase()))
      throw new Error('That username is taken.');
    if (users.some((u) => u.email === mail)) throw new Error('That email already has an account.');

    const id = `u-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
    const newUser: StoredUser = { id, username: uname, email: mail, password };
    users.push(newUser);
    await writeUsers(users);
    await AsyncStorage.setItem(K_CURRENT, id);

    const data = loadSeed();
    await AsyncStorage.setItem(dataKey(id), JSON.stringify(data));
    return { user: stripPw(newUser), data };
  },

  async signIn(usernameOrEmail, password): Promise<Session> {
    const q = usernameOrEmail.trim().toLowerCase();
    const users = await readUsers();
    const u = users.find((x) => x.username.toLowerCase() === q || x.email === q);
    if (!u || u.password !== password) throw new Error('Wrong username/email or password.');
    await AsyncStorage.setItem(K_CURRENT, u.id);
    const data = (await readData(u.id)) ?? loadSeed();
    return { user: stripPw(u), data };
  },

  async signOut() {
    await AsyncStorage.removeItem(K_CURRENT);
  },

  async persistPlant(uid: string, _plant: Plant, allData: AppData) {
    await AsyncStorage.setItem(dataKey(uid), JSON.stringify(allData));
  },
};

function validate(uname: string, mail: string, password: string) {
  if (uname.length < 2) throw new Error('Pick a username of at least 2 characters.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new Error('Enter a valid email address.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');
}
