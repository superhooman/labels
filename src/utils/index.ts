import Fuse from 'fuse.js';

interface WordPosition {
  word: string;
  start: number;
  end: number;
}

export const getWordPositions = (text: string) => {
  const regex = /\b\w+\b/g;
  let match;
  const words: WordPosition[] = [];

  while ((match = regex.exec(text)) !== null) {
    words.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return words;
}

export const fuzzySearch = (text: string, query: string) => {
  const wordObjects = getWordPositions(text);

  const fuse = new Fuse(wordObjects, {
    keys: ["word"],
    threshold: 0.1, // lower = stricter match
    includeScore: true,
  });

  const results = query.split(/\s+/).reduce<WordPosition[]>((acc, word) => {
    const searchResults = fuse.search(word);
    return acc.concat(searchResults.map(result => result.item));
  }, []);

  return results;
};

const removeDuplicateMatches = (matches: WordPosition[]) => {
  const seen = new Set();
  return matches.filter(match => {
    const key = `${match.start}-${match.end}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export const highlightMatches = (text: string, matches: WordPosition[]) => {
  let highlighted = "";
  let lastIndex = 0;

  for (const { start, end } of removeDuplicateMatches(matches).sort((a, b) => a.start - b.start)) {
    highlighted += text.slice(lastIndex, start);
    highlighted += `<mark>${text.slice(start, end)}</mark>`;
    lastIndex = end;
  }

  highlighted += text.slice(lastIndex);
  return highlighted;
}