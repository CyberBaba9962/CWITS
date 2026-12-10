(() => {
  const button = document.getElementById('cwits-lang');
  if (!button) return;
  let language = 'en';
  button.addEventListener('click', () => {
    language = language === 'en' ? 'hi' : 'en';
    document.querySelectorAll('[data-en][data-hi]').forEach((el) => {
      el.textContent = el.dataset[language];
    });
    button.textContent = language === 'en' ? 'हिन्दी' : 'English';
    document.documentElement.lang = language;
  });
})();
