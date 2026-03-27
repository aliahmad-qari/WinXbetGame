// Mock Database and Auth using localStorage
export const mockDb = {
  get: (key: string) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  },
  set: (key: string, value: any) => {
    localStorage.setItem(key, JSON.stringify(value));
  },
  update: (key: string, value: any) => {
    const current = mockDb.get(key) || {};
    mockDb.set(key, { ...current, ...value });
  }
};

// Mock Auth types
export interface FirebaseUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

// Mock Auth state
let currentUser: FirebaseUser | null = mockDb.get('current_user');
const authListeners: ((user: FirebaseUser | null) => void)[] = [];

const notifyListeners = () => {
  authListeners.forEach(listener => listener(currentUser));
};

// Mock Auth functions
export const auth = {
  get currentUser() {
    return currentUser;
  }
};

export const onAuthStateChanged = (authObj: any, callback: (user: FirebaseUser | null) => void) => {
  authListeners.push(callback);
  callback(currentUser);
  return () => {
    const index = authListeners.indexOf(callback);
    if (index > -1) authListeners.splice(index, 1);
  };
};

export const signInWithEmailAndPassword = async (authObj: any, email: string, password: any) => {
  const users = mockDb.get('users_accounts') || {};
  const user = users[email];
  
  if (user && user.password === password) {
    currentUser = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName
    };
    mockDb.set('current_user', currentUser);
    notifyListeners();
    return { user: currentUser };
  }
  throw new Error('auth/invalid-credential');
};

export const createUserWithEmailAndPassword = async (authObj: any, email: string, password: any) => {
  const users = mockDb.get('users_accounts') || {};
  if (users[email]) {
    throw { code: 'auth/email-already-in-use' };
  }
  
  const uid = Math.random().toString(36).substring(2, 15);
  const newUser = {
    uid,
    email,
    password,
    displayName: null
  };
  
  users[email] = newUser;
  mockDb.set('users_accounts', users);
  
  currentUser = {
    uid,
    email,
    displayName: null
  };
  mockDb.set('current_user', currentUser);
  notifyListeners();
  return { user: currentUser };
};

export const updateProfile = async (user: FirebaseUser, profile: { displayName?: string }) => {
  if (currentUser && currentUser.uid === user.uid) {
    currentUser.displayName = profile.displayName || null;
    mockDb.set('current_user', currentUser);
    
    // Update in accounts too
    const users = mockDb.get('users_accounts') || {};
    if (currentUser.email && users[currentUser.email]) {
      users[currentUser.email].displayName = profile.displayName;
      mockDb.set('users_accounts', users);
    }
    
    notifyListeners();
  }
};

export const signOut = async (authObj: any) => {
  currentUser = null;
  localStorage.removeItem('current_user');
  notifyListeners();
};

export const signInWithPopup = async () => {
  throw new Error('Google Sign-In not supported in mock mode');
};
