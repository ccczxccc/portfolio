const contactForm = document.querySelector('.contact-form');

const work = new URLSearchParams(location.search).get('work');
const example = [...document.querySelectorAll('.project-preview')].find(
  link => link.getAttribute('href').split('#', 1)[0] === `projects/${work}/`,
);
const project = example?.closest('.project').querySelector('h3').textContent;
if (project) {
  const note = document.querySelector('#contact-project');
  note.textContent = `Вы выбрали пример «${project}»`;
  note.hidden = false;
}

contactForm.addEventListener('formdata', ({ formData }) => {
  const task = String(formData.get('text') || '').trim();
  const greeting = project
    ? `Здравствуйте, Лев! Хочу обсудить сайт по примеру «${project}».`
    : 'Здравствуйте, Лев! Хочу обсудить проект.';
  formData.set('text', task ? `${greeting}\n\n${task}` : greeting);
});
