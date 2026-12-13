/** Extracts source IDs from the table rows of docs/research/SOURCE_LIBRARY.md (rows start with "| S-" or "| C-"). */
export function parseLibraryIds(markdown: string): Set<string> {
  const ids = new Set<string>();
  for (const line of markdown.split(/\r?\n/)) {
    const m = /^\|\s*([SC]-[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*)\s*\|/.exec(line);
    if (m) ids.add(m[1]);
  }
  return ids;
}

/** Library rows with no registry entry, and registry entries missing from the library. */
export function compareWithLibrary(libraryIds: Set<string>, registryIds: string[]) {
  const reg = new Set(registryIds);
  return {
    missingFromRegistry: [...libraryIds].filter((id) => !reg.has(id)),
    missingFromLibrary: registryIds.filter((id) => !libraryIds.has(id)),
  };
}
