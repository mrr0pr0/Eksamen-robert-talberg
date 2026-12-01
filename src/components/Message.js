export function showMessage(container, text, type) {
  container.replaceChildren();

  if (!text) return;

  const banner = document.createElement('p');
  banner.className = `message message-${type}`;
  banner.textContent = text;
  container.append(banner);
}
