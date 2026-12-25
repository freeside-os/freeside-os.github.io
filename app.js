/* Freeside OS — Accessible Tabs & Progressive Enhancement */

function initTabGroup(container) {
  const tablist = container.querySelector('[role="tablist"]');
  if (!tablist) return;

  const isVertical = tablist.getAttribute('aria-orientation') === 'vertical';
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs
    .map((tab) => container.querySelector(`[role="tabpanel"][aria-labelledby="${tab.id}"]`))
    .filter(Boolean);

  if (tabs.length === 0 || panels.length !== tabs.length) return;

  function activate(index, moveFocus = false) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;

      const panel = panels[i];
      if (selected) {
        panel.removeAttribute('hidden');
      } else {
        panel.hidden = 'until-found';
      }
    });

    if (moveFocus) {
      tabs[index].focus();
      tabs[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, false));

    tab.addEventListener('keydown', (event) => {
      const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';
      const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';

      let nextIndex = null;
      if (event.key === nextKey) {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === prevKey) {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activate(nextIndex, true);
      }
    });
  });

  // Sync tab selection when browser Find-in-Page reveals a hidden="until-found" panel
  panels.forEach((panel, index) => {
    panel.addEventListener('beforematch', () => activate(index, false));
  });

  const initialIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
  );
  activate(initialIndex, false);
}

document.querySelectorAll('[data-tabs]').forEach(initTabGroup);
