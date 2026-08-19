const menuTabs = document.querySelectorAll('.tab');
const menuGroups = document.querySelectorAll('[data-menu]');

menuTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    menuTabs.forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');
    menuGroups.forEach((group) => group.classList.toggle('is-hidden', group.dataset.menu !== tab.dataset.category));
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

const form = document.querySelector('.booking-form');
const message = document.querySelector('.form-message');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = form.querySelector('input[type="text"]').value.trim();
  message.textContent = `${name || 'Спасибо'}! Заявка принята — мы скоро свяжемся с вами.`;
  form.reset();
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.desktop-nav');
menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  nav.classList.toggle('mobile-open', !isOpen);
  nav.style.cssText = !isOpen ? 'display:flex;position:absolute;top:68px;left:0;right:0;flex-direction:column;gap:0;margin:0;padding:12px 6vw;background:var(--cream);border-bottom:1px solid var(--line);box-shadow:0 12px 24px rgba(32,35,31,.08)' : '';
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  nav.classList.remove('mobile-open');
  nav.style.cssText = '';
}));
