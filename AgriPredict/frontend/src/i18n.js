import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import hi from './locales/hi.json'
import te from './locales/te.json'
import gu from './locales/gu.json'

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  te: { translation: te },
  gu: { translation: gu },
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('agri_language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  })

export default i18n
