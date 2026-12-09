export function getFileTreeRevealId(
  previousIds: readonly string[],
  selectedIds: readonly string[],
  locallyChangedId: string | null,
): string | null {
  const previousIdSet = new Set(previousIds);
  const newlySelectedId = selectedIds.find((id) => !previousIdSet.has(id));
  const selectedId = newlySelectedId
    ?? (selectedIds.length === 1 ? selectedIds[0] : null);

  const wasLocallyDeselected = locallyChangedId !== null
    && newlySelectedId === undefined
    && previousIdSet.has(locallyChangedId)
    && !selectedIds.includes(locallyChangedId);

  const isLocalSelection = selectedId === locallyChangedId || wasLocallyDeselected;

  return isLocalSelection ? null : selectedId;
}
