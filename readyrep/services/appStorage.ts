/*
This class is used to store values in browser session object.
*/

/*
SetItem method is use to set item in session storage.
*/
export const setItem = (key: string, value: unknown) => {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  if (typeof value === 'object') {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } else {
    window.sessionStorage.setItem(key, String(value));
  }
}

/*
getItem method is use to get the item from the session storage by the key.
try to use to defaultValue param if you dont want to be return null value if key is not availble in storage. 
*/
export const getItem = <T = unknown>(key: string, defaultValue?: T) => {
  if (typeof window === 'undefined' || !window.sessionStorage) return defaultValue ?? null;
  const storedValue = window.sessionStorage.getItem(key);
  let finalValue: T | null = defaultValue ?? null;
  if (storedValue) {
    try {
      finalValue = JSON.parse(storedValue) as T;
    } catch {
      finalValue = storedValue as unknown as T;
    }
  }
  return finalValue;
}

/*
Remove item method is use to remove specific key from the storage
*/
export const removeItem = (key: string) => {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  window.sessionStorage.removeItem(key);
}

/*
Remove All method is use to remove all the key from the storage
*/
export const removeAll = () => {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  window.sessionStorage.clear();
}