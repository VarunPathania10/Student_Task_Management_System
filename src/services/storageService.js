// =====================================================
// storageService.js  -  a tiny "fake backend" built on localStorage
// Every function returns a Promise, just like a real API call would,
// so the rest of the app is written the same way it would be with a server.
// =====================================================

// how long a pretend network request takes (milliseconds)
export const FAKE_DELAY = 250;

// wait for some time, then continue  ->  await wait(300)
export function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

// reads a value from a storage area. If it is missing or damaged, returns null
// (so one bad value can never break the whole website)
export function readJSON(storage, key) {
  const saved = storage.getItem(key);
  if (saved === null) {
    return null;
  }
  try {
    return JSON.parse(saved);
  } catch (error) {
    return null;
  }
}

// GET: load a value after a short delay
export function getItem(key, storage = localStorage) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      try {
        resolve(readJSON(storage, key));
      } catch (error) {
        reject(new Error("Could not read your saved data."));
      }
    }, FAKE_DELAY);
  });
}

// SAVE: store a value (resolves with the saved value)
export function setItem(key, value, storage = localStorage) {
  return new Promise(function (resolve, reject) {
    try {
      storage.setItem(key, JSON.stringify(value));
      resolve(value);
    } catch (error) {
      // e.g. the browser storage is full or blocked
      reject(new Error("Could not save your changes in this browser."));
    }
  });
}

// DELETE: remove a value
export function removeItem(key, storage = localStorage) {
  return new Promise(function (resolve) {
    storage.removeItem(key);
    resolve();
  });
}
