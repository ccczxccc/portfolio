(() => {
  const frame = document.querySelector('.hero-example');
  const controls = frame.querySelector('.example-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const count = controls.querySelector('.example-count');
  const preview = frame.querySelector('.example-preview');
  const caption = frame.querySelector('.example-copy');
  const strip = frame.querySelector('.example-strip');
  const projects = [...document.querySelectorAll('.project-preview[data-cover]')].map(link => {
    const card = link.closest('.project');
    const href = link.href.split('#', 1)[0];
    return {
      href,
      slug: new URL(href).pathname.split('/').filter(Boolean).pop(),
      cover: link.dataset.cover,
      detail: (link.querySelector('.project-screen') || link.querySelector('img')).src,
      title: card.querySelector('h3').textContent,
      category: card.querySelector('.category').textContent,
    };
  });

  let selected = 0;
  let revision = 0;
  const buttons = [];
  if (strip) {
    projects.forEach((project, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', project.title);
      button.setAttribute('aria-pressed', String(index === selected));
      const thumb = new Image();
      thumb.alt = '';
      thumb.decoding = 'async';
      thumb.width = 220;
      thumb.height = 110;
      thumb.src = `assets/thumb-${project.slug}.webp`;
      thumb.addEventListener('error', () => {
        if (thumb.src !== project.detail) thumb.src = project.detail;
      }, { once: true });
      button.append(thumb);
      button.addEventListener('click', () => select(index));
      strip.append(button);
      buttons.push(button);
    });
    strip.hidden = false;
  }

  async function select(index) {
    selected = index;
    const version = ++revision;
    const project = projects[index];
    preview.href = project.href;
    preview.setAttribute('aria-label', `Открыть демо «${project.title}»`);
    frame.dataset.work = project.slug;
    caption.querySelector('h2').textContent = project.title;
    caption.querySelector('p').textContent = project.category;
    count.textContent = `${index + 1} / ${projects.length}`;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    frame.closest('.hero').dataset.work = project.slug;
    preview.querySelector('.film-glint')?.remove();
    const thumbnail = buttons[index]?.querySelector('img');
    if (thumbnail) preview.querySelector('img').replaceWith(thumbnail.cloneNode(false));

    const photo = new Image();
    photo.alt = '';
    photo.src = project.cover;
    try {
      await photo.decode();
    } catch {
      photo.src = project.detail;
      try {
        await photo.decode();
      } catch {
        return;
      }
    }
    if (version !== revision) return;
    preview.querySelector('img').replaceWith(photo);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.classList.add('cover-enter');
      const glint = document.createElement('i');
      glint.className = 'film-glint';
      glint.setAttribute('aria-hidden', 'true');
      preview.append(glint);
      glint.addEventListener('animationend', () => glint.remove(), { once: true });
    }
  }

  function move(step) {
    select((selected + step + projects.length) % projects.length);
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  frame.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    if (strip?.contains(event.target)) buttons[selected].focus();
  });
  controls.hidden = false;
})();
