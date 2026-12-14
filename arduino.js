document.querySelectorAll('.guide pre code').forEach(code => {
  const source = code.textContent;
  if (!source.startsWith('https://')) {
    code.replaceChildren();
    for (const part of source.split(/(\b\w+(?=\()|\b\d+\b)/)) {
      if (/^\w+$/.test(part)) {
        const token = document.createElement('span');
        token.textContent = part;
        code.append(token);
      } else {
        code.append(part);
      }
    }
  }

  const button = document.createElement('button');
  button.textContent = 'Copy';
  button.setAttribute('aria-live', 'polite');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source);
      button.textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(code);
      button.textContent = 'Selected — copy manually';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 2500);
  });
  code.after(button);
});
