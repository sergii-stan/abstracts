export function getTextOffsetInRoot(root: Node, node: Node, offset: number): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let total = 0;
  let current: Node | null;
  while ((current = walker.nextNode())) {
    if (current === node) {
      return total + offset;
    }
    total += current.textContent?.length ?? 0;
  }
  return total;
}

export function rangeToTextOffsets(
  root: HTMLElement,
  range: Range,
): { start: number; end: number } | null {
  if (!root.contains(range.commonAncestorContainer)) {
    return null;
  }
  const start = getTextOffsetInRoot(root, range.startContainer, range.startOffset);
  const end = getTextOffsetInRoot(root, range.endContainer, range.endOffset);
  if (start > end) {
    return { start: end, end: start };
  }
  return { start, end };
}

export function clampOffset(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
