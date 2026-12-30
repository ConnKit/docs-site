for (const button of document.querySelectorAll('figcaption button')) {
  button.onclick = async () => {
    const block = button.closest('figure').querySelector('code');
    try {
      await navigator.clipboard.writeText(block.textContent);
      button.textContent = 'Copied!';
    } catch {
      window.getSelection().selectAllChildren(block);
      button.textContent = 'Selected';
    }
    setTimeout(() => button.textContent = 'Copy', 1800);
  };
}
