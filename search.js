/**
 * ═══════════════════════════════════════════════════════════════
 * ARIHANT PUB WORK WITH ABHISHEK — SEARCH ENGINE
 * Fuzzy + exact + alias-based verification engine
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

// ─── NORMALISE QUERY ─────────────────────────────────────────────────────────
function normaliseQuery(q) {
  return q.trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s\/\.\-]/gi, '')  // keep slashes and dots for abbreviations
    .replace(/\s+/g, ' ');
}

// ─── DETECT QUERY INTENT ─────────────────────────────────────────────────────
function detectIntent(query) {
  const q = query.trim().toLowerCase();
  const channelKeywords = {
    pub: ['pub','publication','publications'],
    cbse: ['cbse'],
    pkn: ['pkn','prakasan','prakashan'],
  };

  let detectedChannel = null;
  let cleanQuery = q;

  for (const [ch, keywords] of Object.entries(channelKeywords)) {
    for (const kw of keywords) {
      if (q.includes(kw)) {
        detectedChannel = ch;
        cleanQuery = q.replace(new RegExp(`\\b${kw}\\b`, 'gi'), '').trim();
        break;
      }
    }
    if (detectedChannel) break;
  }

  // Detect city intent
  const allCities = DB.getAllCities().map(c => c.toLowerCase());
  const cityFound = allCities.find(c => cleanQuery.includes(c) || q.includes(c));

  // Detect executive intent
  const allExecNames = DB.EXECUTIVES.map(e => e.name.toLowerCase());
  const execFound = DB.EXECUTIVES.find(e =>
    q.includes(e.name.toLowerCase()) ||
    q.includes(e.initials.toLowerCase())
  );

  return {
    channel: detectedChannel,
    city: cityFound ? DB.normaliseCity(cityFound) : null,
    executive: execFound || null,
    cleanQuery: cleanQuery.trim(),
    rawQuery: query.trim(),
  };
}

// ─── EXACT FOR MATCH ─────────────────────────────────────────────────────────
function exactFORMatch(query) {
  const q = normaliseQuery(query);
  return DB.FOR.filter(acc => {
    const shortN = normaliseQuery(acc.shortName);
    const fullN = normaliseQuery(acc.fullName);
    const expandedShort = normaliseQuery(DB.expandName(acc.shortName));
    return shortN === q || fullN === q || expandedShort === q;
  });
}

// ─── PARTIAL FOR MATCH ───────────────────────────────────────────────────────
function partialFORMatch(query) {
  const q = normaliseQuery(query);
  const words = q.split(' ').filter(w => w.length > 1);

  return DB.FOR.filter(acc => {
    const searchPool = [
      normaliseQuery(acc.shortName),
      normaliseQuery(acc.fullName),
      normaliseQuery(DB.expandName(acc.shortName)),
      ...(acc.keywords || []),
    ].join(' ');

    // Count how many words from query appear in pool
    const matchCount = words.filter(w => searchPool.includes(w)).length;
    return matchCount >= Math.max(1, Math.ceil(words.length * 0.4));
  });
}

// ─── FUZZY FOR MATCH via Fuse.js ─────────────────────────────────────────────
function fuzzyFORMatch(query) {
  const corpus = DB.FOR.map(acc => ({
    ...acc,
    searchText: [
      acc.shortName,
      acc.fullName,
      DB.expandName(acc.shortName),
      acc.city,
      ...(acc.keywords || []),
    ].join(' ')
  }));

  const fuse = new Fuse(corpus, {
    keys: ['searchText'],
    threshold: 0.45,
    distance: 120,
    includeScore: true,
    useExtendedSearch: false,
    minMatchCharLength: 2,
  });

  return fuse.search(query).map(r => ({ ...r.item, fuseScore: r.score }));
}

// ─── CITY MATCH ──────────────────────────────────────────────────────────────
function searchByCity(city) {
  const normCity = DB.normaliseCity(city).toLowerCase();
  return DB.FOR.filter(acc =>
    acc.city.toLowerCase() === normCity ||
    (acc.city2 && acc.city2.toLowerCase() === normCity)
  );
}

// ─── EXECUTIVE MATCH ─────────────────────────────────────────────────────────
function searchByExecutive(exec) {
  // Returns territories of this executive
  return {
    executive: exec,
    territories: exec.territories,
  };
}

// ─── CITY TERRITORY INFO ─────────────────────────────────────────────────────
function getCityTerritoryInfo(city, channel) {
  const norm = DB.normaliseCity(city);
  const results = [];

  DB.EXECUTIVES.forEach(exec => {
    let channels = channel ? [channel] : ['publication','cbse','pkn'];
    channels.forEach(ch => {
      const cities = (exec.territories[ch] || []).map(c => DB.normaliseCity(c).toLowerCase());
      if (cities.includes(norm.toLowerCase())) {
        results.push({ executive: exec, channel: ch, city: norm });
      }
    });
  });

  return results;
}

// ─── MAIN SEARCH ─────────────────────────────────────────════════════════════
function performSearch(rawQuery) {
  if (!rawQuery || rawQuery.trim().length < 1) return { type: 'empty', results: [] };

  const query = rawQuery.trim();
  const intent = detectIntent(query);

  const results = [];

  // 1. If executive found in query → return executive profile
  if (intent.executive && intent.cleanQuery.length < 3) {
    return {
      type: 'executive',
      executive: intent.executive,
      query: rawQuery,
    };
  }

  // 2. City-only search
  if (intent.city && !intent.cleanQuery && !intent.channel) {
    const forAccounts = searchByCity(intent.city);
    const cityInfo = getCityTerritoryInfo(intent.city, null);
    return {
      type: 'city',
      city: intent.city,
      forAccounts,
      cityTerritoryInfo: cityInfo,
      query: rawQuery,
    };
  }

  // 3. City + channel search (e.g. "Meerut CBSE")
  if (intent.city && intent.channel) {
    const forAccounts = searchByCity(intent.city);
    const cityInfo = getCityTerritoryInfo(intent.city, intent.channel);
    return {
      type: 'city_channel',
      city: intent.city,
      channel: intent.channel,
      forAccounts,
      cityTerritoryInfo: cityInfo,
      query: rawQuery,
    };
  }

  // 4. FOR account search
  const exact = exactFORMatch(query);
  if (exact.length > 0) {
    return {
      type: 'for',
      matchType: '100',
      matchLabel: '100% VERIFIED',
      results: exact,
      query: rawQuery,
    };
  }

  // Also try with clean query part if channel was detected
  const cleanQ = intent.cleanQuery || query;
  const exactClean = exactFORMatch(cleanQ);
  if (exactClean.length > 0) {
    return {
      type: 'for',
      matchType: '100',
      matchLabel: '100% VERIFIED',
      results: exactClean,
      query: rawQuery,
    };
  }

  // Partial match
  const partial = partialFORMatch(query);
  const partialClean = partialFORMatch(cleanQ);
  const partialCombined = [...new Map([...partial, ...partialClean].map(a => [a.id, a])).values()];

  if (partialCombined.length > 0) {
    return {
      type: 'for',
      matchType: '50',
      matchLabel: '50% MATCH',
      results: partialCombined,
      query: rawQuery,
    };
  }

  // Fuzzy match
  const fuzzy = fuzzyFORMatch(query);
  const fuzzyClean = fuzzyFORMatch(cleanQ);
  const fuzzyCombined = [...new Map([...fuzzy, ...fuzzyClean].map(a => [a.id, a])).values()];

  if (fuzzyCombined.length > 0) {
    // Determine match confidence based on city intent
    if (intent.city) {
      const cityFiltered = fuzzyCombined.filter(a =>
        DB.normaliseCity(a.city).toLowerCase() === intent.city.toLowerCase()
      );
      if (cityFiltered.length > 0) {
        return {
          type: 'for',
          matchType: '50',
          matchLabel: '50% MATCH',
          results: cityFiltered,
          query: rawQuery,
        };
      }
    }
    return {
      type: 'for',
      matchType: '50',
      matchLabel: '50% MATCH',
      results: fuzzyCombined.slice(0, 5),
      query: rawQuery,
    };
  }

  // City search fallback
  if (intent.city) {
    const cityResults = searchByCity(intent.city);
    if (cityResults.length > 0) {
      return {
        type: 'city',
        city: intent.city,
        forAccounts: cityResults,
        cityTerritoryInfo: getCityTerritoryInfo(intent.city, null),
        query: rawQuery,
      };
    }
  }

  // Executive search fallback
  if (intent.executive) {
    return {
      type: 'executive',
      executive: intent.executive,
      query: rawQuery,
    };
  }

  // Check if it looks like an executive name partial
  const execPartial = DB.EXECUTIVES.filter(e =>
    e.name.toLowerCase().includes(query.toLowerCase()) ||
    query.toLowerCase().includes(e.name.toLowerCase().split(' ')[0])
  );
  if (execPartial.length > 0) {
    return {
      type: 'executive',
      executive: execPartial[0],
      query: rawQuery,
    };
  }

  // No match
  return {
    type: 'not_found',
    matchType: '0',
    matchLabel: 'DATA NOT FOUND',
    query: rawQuery,
    results: [],
  };
}

// ─── AUTOCOMPLETE SUGGESTIONS ─────────────────────────────────────────────────
function getAutocompleteSuggestions(query) {
  if (!query || query.trim().length < 1) return [];
  const q = query.trim().toLowerCase();
  const suggestions = [];
  const seen = new Set();

  // FOR accounts
  DB.FOR.forEach(acc => {
    const shortN = acc.shortName.toLowerCase();
    const fullN = acc.fullName.toLowerCase();
    const expandedShort = DB.expandName(acc.shortName).toLowerCase();

    if (shortN.startsWith(q) || fullN.startsWith(q) || expandedShort.includes(q) ||
        (acc.keywords || []).some(k => k.startsWith(q))) {
      if (!seen.has(acc.id)) {
        seen.add(acc.id);
        suggestions.push({
          type: 'for',
          icon: 'fa-store',
          name: acc.shortName,
          sub: `${acc.city} · FOR Account`,
          badge: 'FOR',
          query: acc.shortName,
        });
      }
    }
  });

  // Cities
  DB.getAllCities().forEach(city => {
    if (city.toLowerCase().startsWith(q) || city.toLowerCase().includes(q)) {
      const key = 'city_' + city;
      if (!seen.has(key)) {
        seen.add(key);
        suggestions.push({
          type: 'city',
          icon: 'fa-map-marker-alt',
          name: city,
          sub: 'City · All Channels',
          badge: 'CITY',
          query: city,
        });
      }
    }
  });

  // Executives
  DB.EXECUTIVES.forEach(exec => {
    if (exec.name.toLowerCase().startsWith(q) || exec.name.toLowerCase().includes(q)) {
      if (!seen.has(exec.id)) {
        seen.add(exec.id);
        const channels = Object.entries(exec.territories)
          .filter(([,v]) => v.length > 0)
          .map(([k]) => k.toUpperCase())
          .join(', ');
        suggestions.push({
          type: 'executive',
          icon: 'fa-user-tie',
          name: exec.name,
          sub: `Executive · ${channels}`,
          badge: 'EXEC',
          query: exec.name,
        });
      }
    }
  });

  return suggestions.slice(0, 8);
}

// ─── FORMAT RESULT AS TEXT (for clipboard/PDF) ───────────────────────────────
function formatResultAsText(acc, matchLabel) {
  const lines = [
    '════════════════════════════════',
    'ARIHANT PUBLICATIONS',
    'Field Operations Result',
    '════════════════════════════════',
    `FOR: ${acc.shortName}`,
    `FULL NAME: ${acc.fullName}`,
    `CITY: ${acc.city}`,
    `MATCH: ${matchLabel || '100% VERIFIED'}`,
    '────────────────────────────────',
    `PUBLICATION EXECUTIVE: ${acc.executives.publication || 'N/A'}`,
    `CBSE EXECUTIVE: ${acc.executives.cbse || 'N/A'}`,
    `PKN EXECUTIVE: ${acc.executives.pkn || 'N/A'}`,
    '════════════════════════════════',
  ];
  return lines.join('\n');
}

// ─── EXPORTED ─────────────────────────────────────────────────────────────────
window.SearchEngine = {
  performSearch,
  getAutocompleteSuggestions,
  formatResultAsText,
  detectIntent,
  getCityTerritoryInfo,
  normaliseQuery,
};
