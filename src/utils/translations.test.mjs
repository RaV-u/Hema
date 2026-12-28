import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS, applyDocumentLang, resolveLocale, translate } from './translations.js';

test('every supported locale defines the same keys as English', () => {
  const englishKeys = Object.keys(TRANSLATIONS.en).sort();
  for (const locale of ['hi', 'es']) {
    assert.deepEqual(Object.keys(TRANSLATIONS[locale]).sort(), englishKeys, locale);
  }
});

test('resolveLocale keeps supported locales and falls back to English', () => {
  assert.equal(resolveLocale('es'), 'es');
  assert.equal(resolveLocale('fr'), 'en');
  assert.equal(resolveLocale(null), 'en');
});

test('translate returns the localized label and falls back to English', () => {
  assert.equal(translate('hi', 'findDonors'), 'रक्तदाता खोजें');
  assert.equal(translate('es', 'about'), 'Acerca de');
  assert.equal(translate('xx', 'about'), 'About');
});

test('applyDocumentLang syncs documentElement.lang for every supported locale', () => {
  const doc = { documentElement: { lang: 'en' } };
  for (const locale of ['en', 'hi', 'es']) {
    assert.equal(applyDocumentLang(locale, doc), locale);
    assert.equal(doc.documentElement.lang, locale);
  }
});

test('applyDocumentLang falls back to English for unsupported locales', () => {
  const doc = { documentElement: { lang: 'hi' } };
  applyDocumentLang('fr', doc);
  assert.equal(doc.documentElement.lang, 'en');
});

test('applyDocumentLang is safe when document is unavailable', () => {
  assert.equal(applyDocumentLang('hi', null), 'hi');
  assert.doesNotThrow(() => applyDocumentLang('es'));
});

test('applyDocumentLang syncs og:locale when present in doc', () => {
  const meta = {
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    getAttribute(name) {
      return this.attributes[name];
    },
  };

  const doc = {
    documentElement: { lang: 'en' },
    querySelector(selector) {
      return selector === 'meta[property="og:locale"]' ? meta : null;
    },
  };

  const expected = {
    en: 'en_US',
    hi: 'hi_IN',
    es: 'es_ES',
  };

  for (const [locale, ogLocale] of Object.entries(expected)) {
    assert.equal(applyDocumentLang(locale, doc), locale);
    assert.equal(doc.documentElement.lang, locale);
    assert.equal(meta.getAttribute('content'), ogLocale);
  }
});

test('applyDocumentLang does not fail when og:locale meta is missing', () => {
  const doc = {
    documentElement: { lang: 'en' },
    querySelector() {
      return null;
    },
  };

  assert.doesNotThrow(() => applyDocumentLang('es', doc));
  assert.equal(doc.documentElement.lang, 'es');
});