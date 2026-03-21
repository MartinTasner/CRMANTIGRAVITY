import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './en.json';
import cs from './cs.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      cs: { translation: cs }
    },
    fallbackLng: 'en',
    lng: 'cs', // Default to Czech as per user request
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
