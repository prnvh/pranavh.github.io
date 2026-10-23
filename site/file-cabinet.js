document.querySelectorAll('[data-file-cabinet]').forEach((cabinet) => {
  const buttons = [...cabinet.querySelectorAll('[data-file-select]')];
  function select(index) {
    buttons.forEach((button) => {
      const i = Number(button.dataset.fileSelect);
      button.classList.toggle('fc-isActive', i === index);
      button.setAttribute('aria-pressed', String(i === index));
      const marker = button.querySelector('i');
      if (marker) marker.textContent = i === index ? '—' : '+';
    });
    cabinet.querySelectorAll('[data-file]').forEach((file) => {
      file.classList.toggle('fc-isActive', Number(file.dataset.file) === index);
    });
    cabinet.querySelectorAll('[data-file-panel]').forEach((panel) => {
      panel.hidden = Number(panel.dataset.filePanel) !== index;
    });
    cabinet.querySelector('[data-file-number]').textContent = String(index + 1).padStart(2, '0');
  }
  buttons.forEach((button) => {
    const index = Number(button.dataset.fileSelect);
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const count = cabinet.querySelectorAll('[data-file]').length;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + count) % count;
      select(next);
      const inIndex = button.closest('.research-file-index');
      const scope = inIndex || cabinet.querySelector('.fc-cabinet');
      scope.querySelector('[data-file-select="' + next + '"]').focus();
    });
  });
});
