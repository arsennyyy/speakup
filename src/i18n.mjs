import english from './i18n-en.mjs';

let activeLanguage = 'ru';

export function setLanguage(language) {
  activeLanguage = language === 'en' ? 'en' : 'ru';
}

export function language() {
  return activeLanguage;
}

export function t(source, values = []) {
  const message = activeLanguage === 'en' && Object.hasOwn(english, source) ? english[source] : source;
  return values.length ? message.replace(/\{(\d+)\}/g, (original, index) => values[index] ?? original) : message;
}

export function localizedSpeech(clips, selectedLanguage) {
  if (selectedLanguage !== 'en') return clips;
  return clips.map(id => id.startsWith('voice-') || (id.startsWith('coach-') && !id.startsWith('coach-example-'))
    ? id + '-en' : id);
}
