// Copyright (C) turkbitig.com. All Rights Reserved.

document.addEventListener('DOMContentLoaded', () => {
  const state = {
    clickedRootId: null,
    clickedIndex: null
  };
  const CONTAINER_SELECTOR = '[id] .irk, [id] .iblat, [id] .ibtr';

  const processContainers = () => {
    const containers = document.querySelectorAll(CONTAINER_SELECTOR);
    containers.forEach(element => {
      const parts = element.textContent.split(':');
      const frag = document.createDocumentFragment();
      parts.forEach((word, index) => {
        const span = document.createElement('span');
        span.className = 'word';
        span.dataset.index = String(index);
        span.textContent = word;
        frag.appendChild(span);
        if (index < parts.length - 1) {
          frag.appendChild(document.createTextNode(':'));
        }
      });
      element.replaceChildren(frag);
    });
  };

  const bindEventListeners = () => {
    document.addEventListener('mouseover', handleWordInteraction);
    document.addEventListener('mouseout', handleWordInteraction);
    document.addEventListener('click', handleWordInteraction);

    document.querySelectorAll(CONTAINER_SELECTOR).forEach(container => {
      container.addEventListener('mouseleave', clearHoverHighlight);
    });
  };

  const handleWordInteraction = (e) => {
    const wordElement = e.target && e.target.closest ? e.target.closest('.word') : null;
    if (!wordElement) {
      if (e.type === 'click') clearClickedHighlight();
      return;
    }

    const rootElement = wordElement.closest('[id]');
    if (!rootElement) return;

    const rootId = rootElement.id;
    const newIndex = parseInt(wordElement.dataset.index, 10);
    if (Number.isNaN(newIndex)) return;

    if (e.type === 'click') {
      if (state.clickedRootId === rootId && state.clickedIndex === newIndex) {
        clearClickedHighlight();
      } else {
        updateClickedHighlight(rootElement, newIndex);
      }
    } else if (e.type === 'mouseover') {
      updateHoverHighlight(rootElement, newIndex);
    } else if (e.type === 'mouseout') {
      if (!wordElement.contains(e.relatedTarget)) {
        clearHoverHighlight();
      }
    }
  };

  const updateHoverHighlight = (rootElement, index) => {
    clearHoverHighlight();
    const words = rootElement.querySelectorAll(`.word[data-index="${index}"]`);
    for (const word of words) {
      word.classList.add('hover-highlight');
    }
  };

  const updateClickedHighlight = (rootElement, index) => {
    clearClickedHighlight();
    const words = rootElement.querySelectorAll(`.word[data-index="${index}"]`);
    for (const word of words) {
      word.classList.add('clicked-highlight');
    }
    state.clickedRootId = rootElement.id;
    state.clickedIndex = index;
  };

  const clearClickedHighlight = () => {
    const elements = document.querySelectorAll('.clicked-highlight');
    for (const el of elements) {
      el.classList.remove('clicked-highlight');
    }
    state.clickedRootId = null;
    state.clickedIndex = null;
  };

  const clearHoverHighlight = () => {
    const elements = document.querySelectorAll('.hover-highlight');
    for (const el of elements) {
      el.classList.remove('hover-highlight');
    }
  };

  processContainers();
  bindEventListeners();
});
