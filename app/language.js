export const languageStorageKey = 'profile-language'

// The server renders English. For a returning Arabic visitor, set the direction
// before the first paint and hide the page until the client has switched.
export const initializeLanguage = `
  try {
    if (localStorage.getItem(${JSON.stringify(languageStorageKey)}) === 'ar') {
      const root = document.documentElement;
      root.lang = 'ar';
      root.dir = 'rtl';
      root.dataset.languagePending = '';
      // Never leave the page hidden if the app fails to load.
      setTimeout(() => delete root.dataset.languagePending, 4000);
    }
  } catch {}
`
