function words(value) {
  return String(value || '').normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

function projectWords(value) {
  return words(value).map((word) => word === 'plots' ? 'plot' : word);
}

function labelWithoutTownship(tokens, township) {
  const parent = words(township);
  if (parent.length < 2) return tokens.join(' ');

  const shortNames = [parent[0], parent.map((word) => word[0]).join('')];
  if (shortNames.includes(tokens[0])) return tokens.slice(1).join(' ');
  if (shortNames.includes(tokens.at(-1))) return tokens.slice(0, -1).join(' ');
  return tokens.join(' ');
}

export function projectDisplayName(society, subArea) {
  const parent = words(subArea.title);
  const initials = parent.map((word) => word[0]).join('');
  const [prefix, ...rest] = society.name.trim().split(/\s+/);
  return parent.length > 1 && rest.length && prefix.toLowerCase() === initials
    ? rest.join(' ')
    : society.name;
}

export function findListingProject(area, property) {
  if (!area || property.areaKey !== area.key) return null;
  const location = projectWords(property.location);
  if (!location.length) return null;
  const fullLocation = location.join(' ');
  let match = null;

  for (const subArea of area.subAreas) {
    const shortLocation = labelWithoutTownship(location, subArea.title);
    for (const society of subArea.societies) {
      const name = projectWords(society.name);
      const fullMatch = fullLocation === name.join(' ');
      const shortMatch = shortLocation.includes(' ') && shortLocation === labelWithoutTownship(name, subArea.title);
      if (fullMatch || shortMatch) {
        // A shared name cannot identify a project reliably.
        if (match) return null;
        match = { subArea, society };
      }
    }
  }

  return match;
}
