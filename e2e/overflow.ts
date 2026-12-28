import type { Locator } from '@playwright/test';

/** Text that runs out of its card, and how far the page scrolls sideways. */
export const findOverflow = (body: Locator) =>
  body.evaluate(() => {
    const found: string[] = [];
    for (const card of document.querySelectorAll('.card, .modal-card')) {
      const edge = card.getBoundingClientRect().right + 1;
      const texts = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      while (texts.nextNode()) {
        const text = texts.currentNode.textContent?.trim();
        const range = document.createRange();
        range.selectNodeContents(texts.currentNode);
        if (text && range.getBoundingClientRect().right > edge) found.push(text);
      }
    }
    const extra = document.documentElement.scrollWidth - window.innerWidth;
    if (extra > 0) found.push(`page scrolls sideways by ${extra}px`);
    return found;
  });
