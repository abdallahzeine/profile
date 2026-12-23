import { useSyncExternalStore } from 'react'
import { languageStorageKey } from '../app/language'
import about from '../content/about.json'
import aboutAr from '../content/ar/about.json'
import dateWords from '../content/ar/dates.json'
import heroAr from '../content/ar/hero.json'
import projectsAr from '../content/ar/projects.json'
import siteAr from '../content/ar/site.json'
import hero from '../content/hero.json'
import projects from '../content/projects.json'
import site from '../content/site.json'

const languageChange = 'profile-language-change'
const dateWord = new RegExp(Object.keys(dateWords).join('|'), 'g')

const nameOf = (entry) =>
  entry.company ?? entry.degree ?? entry.title ?? entry.role ?? entry.name ?? entry.label ?? entry

// Lays the Arabic text over the English data, so icons, links, images and dates
// keep one source. List entries are matched by name rather than position, so
// reordering the English content cannot mismatch them. Untranslated text stays
// in English.
function localize(source, text, key) {
  if (key === 'period' || key === 'date') return source.replace(dateWord, (word) => dateWords[word])
  if (Array.isArray(source)) return source.map((entry) => localize(entry, text?.[nameOf(entry)]))
  if (typeof source !== 'object' || source === null) return text ?? source
  return Object.fromEntries(Object.keys({ ...source, ...text })
    .map((field) => [field, localize(source[field], text?.[field], field)]))
}

const content = {
  en: { language: 'en', otherLanguage: 'ar', site, hero, about, projects: projects.projects },
  ar: {
    language: 'ar',
    otherLanguage: 'en',
    site: localize(site, siteAr),
    hero: localize(hero, heroAr),
    about: localize(about, aboutAr),
    projects: localize(projects, projectsAr).projects,
  },
}

// <html lang> holds the choice, so it works even when storage is unavailable.
const getLanguage = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en')
const getServerSnapshot = () => 'en'

function applyLanguage(language) {
  const root = document.documentElement
  root.lang = language
  root.dir = language === 'ar' ? 'rtl' : 'ltr'
}

function subscribe(onChange) {
  const syncStorage = (event) => {
    if (event.key !== languageStorageKey && event.key !== null) return
    applyLanguage(event.newValue === 'ar' ? 'ar' : 'en')
    onChange()
  }

  window.addEventListener(languageChange, onChange)
  window.addEventListener('storage', syncStorage)

  return () => {
    window.removeEventListener(languageChange, onChange)
    window.removeEventListener('storage', syncStorage)
  }
}

export function toggleLanguage() {
  const language = content[getLanguage()].otherLanguage
  applyLanguage(language)
  try {
    window.localStorage.setItem(languageStorageKey, language)
  } catch {
    // Apply the choice for this visit if storage is unavailable.
  }
  window.dispatchEvent(new Event(languageChange))
}

export function useLanguage() {
  return content[useSyncExternalStore(subscribe, getLanguage, getServerSnapshot)]
}
