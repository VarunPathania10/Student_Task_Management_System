// =====================================================
// authService.js  -  sign in, create account, guest login, logout
//
// IMPORTANT: this is a FRONT-END DEMONSTRATION only.
// Accounts are kept in the browser's localStorage, which is NOT secure:
// anyone using this browser can read them. A real app would send the
// details to a server that checks them and stores hashed passwords.
// =====================================================
import { readJSON, setItem, wait } from "./storageService";

const USER_KEY = "folioUser";        // who is logged in
const ACCOUNTS_KEY = "folioAccounts"; // every account created with "Create one"

// the user who is logged in right now (or null)
// "Remember me" ticked  -> localStorage   (stays after closing the browser)
// "Remember me" empty   -> sessionStorage (cleared when the tab closes)
export function getCurrentUser() {
  return readJSON(localStorage, USER_KEY) || readJSON(sessionStorage, USER_KEY);
}

function saveLoggedInUser(user, remember) {
  const text = JSON.stringify(user);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
  if (remember) {
    localStorage.setItem(USER_KEY, text);
  } else {
    sessionStorage.setItem(USER_KEY, text);
  }
}

function getAccounts() {
  return readJSON(localStorage, ACCOUNTS_KEY) || [];
}

// ---------- input checks (same rules and messages as the original sign in page) ----------
// returns an error message, or "" when everything is fine
export function validateCredentials({ name, email, password, creatingAccount }) {
  // name: only needed when creating an account.
  // 2 to 40 characters, only letters, spaces, dots, hyphens and apostrophes
  if (creatingAccount) {
    if (name.trim() === "") {
      return "Please enter your full name.";
    }
    if (!/^[A-Za-z][A-Za-z .'-]{1,39}$/.test(name.trim())) {
      return "Name must be 2-40 characters and use only letters, spaces, dots, hyphens or apostrophes.";
    }
  }
  // simple email pattern: something@something.something (no spaces)
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email.trim() === "" || !emailPattern.test(email.trim())) {
    return "Please enter a valid email address, like you@example.com.";
  }
  if (password === "") {
    return "Please enter your password.";
  }
  if (creatingAccount && password.length < 6) {
    return "Please choose a password with at least 6 characters.";
  }
  return "";
}

// ---------- SIGN IN ----------
export async function signIn({ email, password, remember }) {
  await wait(600); // pretend we are talking to a server
  const cleanEmail = email.trim().toLowerCase();
  const found = getAccounts().find(function (account) {
    return account.email === cleanEmail;
  });
  if (!found) {
    throw new Error("No account found with this email. Click 'Create one' to sign up.");
  }
  if (found.password !== password) {
    throw new Error("Wrong password. Please try again.");
  }
  const user = { name: found.name, email: found.email, guest: false };
  saveLoggedInUser(user, remember);
  return user;
}

// ---------- CREATE ACCOUNT ----------
export async function signUp({ name, email, password, remember }) {
  await wait(600);
  const cleanEmail = email.trim().toLowerCase();
  const accounts = getAccounts();
  const exists = accounts.some(function (account) {
    return account.email === cleanEmail;
  });
  if (exists) {
    throw new Error("An account with this email already exists. Try signing in.");
  }
  accounts.push({ name: name.trim(), email: cleanEmail, password: password });
  await setItem(ACCOUNTS_KEY, accounts);

  const user = { name: name.trim(), email: cleanEmail, guest: false };
  saveLoggedInUser(user, remember);
  return user;
}

// ---------- CONTINUE AS GUEST ----------
export async function continueAsGuest() {
  await wait(300);
  const user = { name: "Guest", email: "guest", guest: true };
  saveLoggedInUser(user, false);
  return user;
}

// ---------- FORGOT PASSWORD ----------
// there is no email server in a front-end project, so this always rejects
export function requestPasswordReset() {
  return Promise.reject(new Error("Password reset isn't available in this demo."));
}

// ---------- LOGOUT ----------
// only the login is removed: the user's tasks stay saved for next time
export function signOut() {
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
  return Promise.resolve();
}

export const AUTH_USER_KEY = USER_KEY;
