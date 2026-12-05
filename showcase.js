(() => {
  const frame = document.querySelector('.hero-example');
  const controls = frame.querySelector('.example-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const count = controls.querySelector('.example-count');
  const preview = frame.querySelector('.example-preview');
  const caption = frame.querySelector('.example-copy');
  const projects = [...document.querySelectorAll('.project-preview[data-cover]')];
  let selected = 0;
  let revision = 0;

  async function move(step) {
    selected = (selected + step + projects.length) % projects.length;
    const index = selected;
    const version = ++revision;
    const project = projects[index];
    const card = project.closest('.project');
    const title = card.querySelector('h3').textContent;
    const photo = new Image(1536, 1024);
    photo.alt = '';
    photo.src = project.dataset.cover;
    try {
      await photo.decode();
    } catch {
      if (version === revision) selected = projects.findIndex(item => item.href === preview.href);
      return;
    }
    if (version !== revision) return;
    preview.querySelector('img').replaceWith(photo);
    preview.href = project.href.split('#', 1)[0];
    preview.setAttribute('aria-label', `Открыть ${title}`);
    frame.dataset.work = project.getAttribute('href').split('/')[1];
    caption.querySelector('h2').textContent = title;
    caption.querySelector('p').textContent = card.querySelector('.category').textContent;
    count.textContent = `${index + 1} / ${projects.length}`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.animate([{ opacity: .65, transform: 'scale(1.025)' }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 280, easing: 'ease-out' });
    }
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  controls.hidden = false;
})();
