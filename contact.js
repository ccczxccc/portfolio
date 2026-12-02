const contactForm = document.querySelector('.contact-form');

contactForm.addEventListener('formdata', ({ formData }) => {
  const task = String(formData.get('text') || '').trim();
  const greeting = 'Здравствуйте, Лев! Хочу обсудить проект.';
  formData.set('text', task ? `${greeting}\n\n${task}` : greeting);
});
