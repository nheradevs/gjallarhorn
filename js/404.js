/* Bilingual 404 for Gjallarhorn. English and Spanish live on separate URLs, but
   Cloudflare serves a single 404.html for both, so the language is resolved here:
   an explicit ?lang= wins, otherwise the browser language decides. */
(function () {
  'use strict';

  var T = {
    en: {
      title: 'Page not found | Gjallarhorn',
      desc: 'This page is not part of the exhibition. Gjallarhorn is a 3D exhibition about the Viking Age in Europe, 793 to 1066.',
      skip: 'Skip to content',
      over: 'Wrong hall',
      h1: 'This room is not part of the exhibition.',
      p: 'The address you followed does not exist here. Gjallarhorn is a single page: the Viking Age in Europe, 793 to 1066, told through one figure and four moments.',
      home: 'Back to the exhibition',
      alt: 'Ver en español',
      altHref: '?lang=es',
      altLang: 'es',
      demo: 'Demo page for a portfolio. No data is collected or sent.'
    },
    es: {
      title: 'Página no encontrada | Gjallarhorn',
      desc: 'Esta página no es parte de la exhibición. Gjallarhorn es una exhibición 3D sobre la Era Vikinga en Europa, 793 a 1066.',
      skip: 'Ir al contenido',
      over: 'Sala equivocada',
      h1: 'Esta sala no es parte de la exhibición.',
      p: 'La dirección que seguiste no existe aquí. Gjallarhorn es una sola página: la Era Vikinga en Europa, de 793 a 1066, contada a través de una figura y cuatro momentos.',
      home: 'Volver a la exhibición',
      alt: 'Read in English',
      altHref: '?lang=en',
      altLang: 'en',
      demo: 'Página de demostración para portafolio. Ningún dato es recogido ni enviado.'
    }
  };

  var root = document.documentElement;
  var altLink = document.getElementById('nf-lang');
  var meta = document.querySelector('meta[name="description"]');

  var param = new URLSearchParams(location.search).get('lang');
  var inSpanishPath = location.pathname === '/es' || location.pathname.indexOf('/es/') === 0;
  var prefersSpanish = (navigator.language || 'en').toLowerCase().indexOf('es') === 0;

  var lang = param === 'es' || param === 'en'
    ? param
    : (inSpanishPath || prefersSpanish ? 'es' : 'en');

  var d = T[lang];
  root.lang = lang;
  document.title = d.title;
  if (meta) meta.setAttribute('content', d.desc);

  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.getAttribute('data-i18n');
    if (d[key]) el.textContent = d[key];
  });

  // Home link always points at the exhibition in the current language.
  var home = document.querySelector('.nf-actions .more');
  if (home) home.setAttribute('href', lang === 'es' ? '/es/' : '/');

  if (altLink) {
    altLink.setAttribute('href', d.altHref);
    altLink.setAttribute('hreflang', d.altLang);
    altLink.setAttribute('lang', d.altLang);
    altLink.textContent = d.alt;
  }
})();
