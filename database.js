/**
 * ═══════════════════════════════════════════════════════════════
 * ARIHANT PUB WORK WITH ABHISHEK — DATABASE
 * All FOR accounts, executive mapping, territory data
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

// ─── ABBREVIATION DICTIONARY ─────────────────────────────────────────────────
const ABBREVIATIONS = {
  // Type suffixes
  'b/d': 'Book Distributor',
  'bd': 'Book Distributor',
  'book distributor': 'b/d',
  'p/b': 'Pustak Bhandar',
  'pb': 'Pustak Bhandar',
  'pustak bhandar': 'p/b',
  'b/c': 'Book Center',
  'bc': 'Book Center',
  'book center': 'b/c',
  'b/a': 'Book Agency',
  'ba': 'Book Agency',
  'book agency': 'b/a',
  'b/s': 'Book Store',
  'bs': 'Book Store',
  'book store': 'b/s',
  'b/p': 'Book Point',
  'bp': 'Book Point',
  'book point': 'b/p',
  'n/a': 'News Agency',
  'na': 'News Agency',
  'news agency': 'n/a',
  'l/p': 'Learning Place',
  'lp': 'Learning Place',
  'learning place': 'l/p',
  'p/k': 'Pustak Kendra',
  'pk': 'Pustak Kendra',
  'pustak kendra': 'p/k',
  'p.l.m': 'Pvt. Ltd. Mktg.',
  'plm': 'Pvt. Ltd. Mktg.',
  // Channel abbreviations
  'pub': 'Publication',
  'publication': 'pub',
  'pkn': 'Prakasan',
  'prakasan': 'pkn',
  'cbse': 'CBSE',
  // Special tags
  'esd': 'Education Store & Distributor',
  'csd': 'Canteen Store Department',
  'enter.': 'Enterprises',
  'ins.': 'Institute',
  'sch.': 'School',
  'jnv': 'Jawahar Navodaya Vidyalaya',
  'acad.': 'Academy',
  'acadamy': 'Academy',
  'indentures': 'Indentures',
};

// ─── FULL NAME EXPANSIONS ─────────────────────────────────────────────────────
function expandName(name) {
  return name
    .replace(/\bB\/D\b/gi, 'Book Distributor')
    .replace(/\bP\/B\b/gi, 'Pustak Bhandar')
    .replace(/\bB\/C\b/gi, 'Book Center')
    .replace(/\bB\/A\b/gi, 'Book Agency')
    .replace(/\bB\/S\b/gi, 'Book Store')
    .replace(/\bB\/P\b/gi, 'Book Point')
    .replace(/\bN\/A\b/gi, 'News Agency')
    .replace(/\bL\/P\b/gi, 'Learning Place')
    .replace(/\bP\/K\b/gi, 'Pustak Kendra')
    .replace(/\bP\.L\.M\b/gi, 'Pvt. Ltd. Mktg.')
    .replace(/\bEnter\.\b/gi, 'Enterprises')
    .replace(/\bIns\.\b/gi, 'Institute')
    .replace(/\bSch\.\b/gi, 'School')
    .replace(/\bAcad\.\b/gi, 'Academy')
    .replace(/\bAcadamy\b/gi, 'Academy');
}

// ─── EXECUTIVE TERRITORY MAP ──────────────────────────────────────────────────
const EXECUTIVES = [
  {
    id: 'EX01',
    name: 'Anchit Chauhan',
    initials: 'AC',
    territories: {
      publication: ['Roorkee','Haridwar','Kotdwar','Dehradun','Uttarkashi','Rishikesh','Gopeshwar','Chamoli'],
      cbse: ['Roorkee','Haridwar','Kotdwar'],
      pkn: ['Roorkee','Haridwar','Kotdwar'],
    }
  },
  {
    id: 'EX02',
    name: 'Mahavir',
    initials: 'MV',
    territories: {
      publication: [],
      cbse: ['Dehradun','Uttarkashi','Rishikesh','Gopeshwar','Chamoli','Karanprayag'],
      pkn: ['Dehradun','Uttarkashi','Rishikesh','Gopeshwar','Chamoli','Karanprayag'],
    }
  },
  {
    id: 'EX03',
    name: 'Piyush Sir',
    initials: 'PS',
    territories: {
      publication: ['Saharanpur','Muzaffarnagar','Bijnore','Najibabad','Shamli','Chandpur','Deoband','Dhampur'],
      cbse: [],
      pkn: [],
    }
  },
  {
    id: 'EX04',
    name: 'Sachin Sir',
    initials: 'SS',
    territories: {
      publication: ['Moradabad','Chandausi','Thakurdwara','Rampur','Sambhal','Amroha','Gairola'],
      cbse: [],
      pkn: [],
    }
  },
  {
    id: 'EX05',
    name: 'Narendra Sir',
    initials: 'NS',
    territories: {
      publication: ['Meerut','Baghpat','Baraut'],
      cbse: [],
      pkn: [],
    }
  },
  {
    id: 'EX06',
    name: 'Kunal Verma',
    initials: 'KV',
    territories: {
      publication: ['Hapur','Bulandsahar'],
      cbse: [],
      pkn: [],
    }
  },
  {
    id: 'EX07',
    name: 'Anurag Tiwari Sir',
    initials: 'AT',
    territories: {
      publication: [],
      cbse: ['Meerut','Bulandsahar','Saharanpur','Deoband','New Delhi','Khurja','Hapur'],
      pkn: [],
    }
  },
  {
    id: 'EX08',
    name: 'Sandeep Gupta',
    initials: 'SG',
    territories: {
      publication: [],
      cbse: ['Moradabad','Shambhal','Sambhal','Rampur','Chandausi','Thakurdwara','Amroha'],
      pkn: [],
    }
  },
  {
    id: 'EX09',
    name: 'Sonu Chaudhary Sir',
    initials: 'SC',
    territories: {
      publication: [],
      cbse: ['Baraut','Dhampur','Muzaffarnagar','Bijnore','Chandpur','Noorpur','Shamli','Najibabad','Modinagar'],
      pkn: [],
    }
  },
  {
    id: 'EX10',
    name: 'Avdesh Kumar',
    initials: 'AK',
    territories: {
      publication: [],
      cbse: [],
      pkn: ['Saharanpur','Muzaffarnagar','Bijnore','Najibabad','Shamli','Chandpur','Deoband','Dhampur','Hapur','Bulandsahar','Meerut','Baghpat','Moradabad','Chandausi','Thakurdwara','Rampur','Shambhal','Sambhal','Amroha','Noorpur'],
    }
  },
];

// ─── CITY ALIASES (normalisation) ─────────────────────────────────────────────
const CITY_ALIASES = {
  'baghpat (baraut)': 'Baghpat',
  'baghpat': 'Baghpat',
  'baraut': 'Baraut',
  'shambhal': 'Sambhal',
  'sambhal': 'Sambhal',
  'new delhi': 'New Delhi',
  'delhi': 'New Delhi',
  'saharanpur/haridwar': 'Saharanpur',
};

function normaliseCity(city) {
  const key = city.trim().toLowerCase();
  return CITY_ALIASES[key] || city.trim();
}

// ─── EXECUTIVE LOOKUP BY CITY + CHANNEL ──────────────────────────────────────
function getExecutiveForCityChannel(city, channel) {
  const norm = normaliseCity(city).toLowerCase();
  for (const exec of EXECUTIVES) {
    const cities = (exec.territories[channel] || []).map(c => normaliseCity(c).toLowerCase());
    if (cities.includes(norm)) return exec.name;
  }
  return null;
}

// ─── FOR ACCOUNT DATABASE ─────────────────────────────────────────────────────
const FOR_DATABASE = [
  {
    id: 'FOR001',
    shortName: 'Annu B/C',
    fullName: 'Annu Book Center',
    city: 'Dehradun',
    tags: ['CSD'],
    keywords: ['annu', 'bc', 'book center', 'dehradun'],
  },
  {
    id: 'FOR002',
    shortName: 'Azad Cards',
    fullName: 'Azad Cards',
    city: 'Rishikesh',
    tags: [],
    keywords: ['azad', 'cards', 'rishikesh'],
  },
  {
    id: 'FOR003',
    shortName: 'Ariya P/B',
    fullName: 'Ariya Pustak Bhandar',
    city: 'Roorkee',
    tags: [],
    keywords: ['ariya', 'pb', 'pustak bhandar', 'roorkee'],
  },
  {
    id: 'FOR004',
    shortName: 'Asha B/A',
    fullName: 'Asha Book Agency',
    city: 'Meerut',
    tags: [],
    keywords: ['asha', 'ba', 'book agency', 'meerut'],
  },
  {
    id: 'FOR005',
    shortName: 'Bhandari Enter.',
    fullName: 'Bhandari Enterprises',
    city: 'Kotdwar',
    tags: [],
    keywords: ['bhandari', 'enter', 'enterprises', 'kotdwar'],
  },
  {
    id: 'FOR006',
    shortName: 'Bandhu B/D',
    fullName: 'Bandhu Book Depot',
    city: 'Bijnore',
    tags: [],
    keywords: ['bandhu', 'bd', 'book depot', 'book distributor', 'bijnore'],
  },
  {
    id: 'FOR007',
    shortName: 'Beacon L/P',
    fullName: 'Beacon Learning Place',
    city: 'Meerut',
    tags: [],
    keywords: ['beacon', 'lp', 'learning place', 'meerut'],
  },
  {
    id: 'FOR008',
    shortName: 'Dhruvaksh Acadamy',
    fullName: 'Dhruvaksh Academy',
    city: 'Saharanpur',
    tags: [],
    keywords: ['dhruvaksh', 'academy', 'acadamy', 'saharanpur'],
  },
  {
    id: 'FOR009',
    shortName: 'Gupta N/A',
    fullName: 'Gupta News Agency',
    city: 'Najibabad',
    tags: [],
    keywords: ['gupta', 'na', 'news agency', 'najibabad'],
  },
  {
    id: 'FOR010',
    shortName: 'Garg P/B',
    fullName: 'Garg Pustak Bhandar',
    city: 'Moradabad',
    tags: [],
    keywords: ['garg', 'pb', 'pustak bhandar', 'moradabad'],
  },
  {
    id: 'FOR011',
    shortName: 'Ghanshyam B/D',
    fullName: 'Ghanshyam Book Distributor',
    city: 'Meerut',
    tags: [],
    keywords: ['ghanshyam', 'bd', 'book distributor', 'meerut'],
  },
  {
    id: 'FOR012',
    shortName: 'Garg B/S',
    fullName: 'Garg Book Store',
    city: 'Hapur',
    tags: [],
    keywords: ['garg', 'bs', 'book store', 'hapur'],
  },
  {
    id: 'FOR013',
    shortName: 'Inder B/A',
    fullName: 'Inder Book Agency',
    city: 'Dehradun',
    tags: [],
    keywords: ['inder', 'ba', 'book agency', 'dehradun'],
  },
  {
    id: 'FOR014',
    shortName: 'Ideal B/D',
    fullName: 'Ideal Book Distributor',
    city: 'Meerut',
    tags: [],
    keywords: ['ideal', 'bd', 'book distributor', 'meerut'],
  },
  {
    id: 'FOR015',
    shortName: 'Jain N/A',
    fullName: 'Jain News Agency',
    city: 'Roorkee',
    tags: [],
    keywords: ['jain', 'na', 'news agency', 'roorkee'],
  },
  {
    id: 'FOR016',
    shortName: 'Madan Enter.',
    fullName: 'Madan Enterprises',
    city: 'Dehradun',
    tags: [],
    keywords: ['madan', 'enter', 'enterprises', 'dehradun'],
  },
  {
    id: 'FOR017',
    shortName: 'Mahi B/P',
    fullName: 'Mahi Book Point',
    city: 'Meerut',
    tags: [],
    keywords: ['mahi', 'bp', 'book point', 'meerut'],
  },
  {
    id: 'FOR018',
    shortName: 'Malhotra B/D',
    fullName: 'Malhotra Book Distributor',
    city: 'Saharanpur',
    tags: [],
    keywords: ['malhotra', 'bd', 'book distributor', 'saharanpur'],
  },
  {
    id: 'FOR019',
    shortName: 'Maansi B/P',
    fullName: 'Maansi Book Point',
    city: 'Meerut',
    tags: [],
    keywords: ['maansi', 'mansi', 'bp', 'book point', 'meerut'],
  },
  {
    id: 'FOR020',
    shortName: 'Pms. Sch. JNV',
    fullName: 'PMS School JNV',
    city: 'Saharanpur',
    city2: 'Haridwar',
    tags: ['JNV'],
    keywords: ['pms', 'sch', 'school', 'jnv', 'navodaya', 'saharanpur', 'haridwar'],
  },
  {
    id: 'FOR021',
    shortName: 'Paramveer Singhal (ESD)',
    fullName: 'Paramveer Singhal Education Store & Distributor',
    city: 'Meerut',
    tags: ['ESD'],
    keywords: ['paramveer', 'singhal', 'esd', 'education store', 'meerut'],
  },
  {
    id: 'FOR022',
    shortName: 'Perfection Ins.(CSD)',
    fullName: 'Perfection Institute (CSD)',
    city: 'Saharanpur',
    tags: ['CSD'],
    keywords: ['perfection', 'ins', 'institute', 'csd', 'saharanpur'],
  },
  {
    id: 'FOR023',
    shortName: 'Ravi B/D',
    fullName: 'Ravi Book Distributor',
    city: 'Meerut',
    tags: [],
    keywords: ['ravi', 'bd', 'book distributor', 'meerut'],
  },
  {
    id: 'FOR024',
    shortName: 'R. Lall B/D',
    fullName: 'R. Lall Book Distributor',
    city: 'Meerut',
    tags: [],
    keywords: ['r lall', 'rlall', 'lall', 'bd', 'book distributor', 'meerut'],
  },
  {
    id: 'FOR025',
    shortName: 'Raj B/D',
    fullName: 'Raj Book Distributor',
    city: 'Meerut',
    tags: [],
    keywords: ['raj', 'bd', 'book distributor', 'meerut'],
  },
  {
    id: 'FOR026',
    shortName: 'Rishi P/K',
    fullName: 'Rishi Pustak Kendra',
    city: 'Gopeshwar',
    tags: [],
    keywords: ['rishi', 'pk', 'pustak kendra', 'gopeshwar'],
  },
  {
    id: 'FOR027',
    shortName: 'Shyam P/B',
    fullName: 'Shyam Pustak Bhandar',
    city: 'Saharanpur',
    tags: [],
    keywords: ['shyam', 'pb', 'pustak bhandar', 'saharanpur'],
  },
  {
    id: 'FOR028',
    shortName: 'Savv Indentures P.L.M',
    fullName: 'Savv Indentures Pvt. Ltd. Mktg.',
    city: 'New Delhi',
    tags: [],
    keywords: ['savv', 'indentures', 'plm', 'pvt', 'new delhi', 'delhi'],
  },
  {
    id: 'FOR029',
    shortName: 'Sumit B/D',
    fullName: 'Sumit Book Distributor',
    city: 'Amroha',
    tags: [],
    keywords: ['sumit', 'bd', 'book distributor', 'amroha'],
  },
  {
    id: 'FOR030',
    shortName: 'Subhas B/D',
    fullName: 'Subhas Book Distributor',
    city: 'Mawana',
    tags: [],
    keywords: ['subhas', 'subhash', 'bd', 'book distributor', 'mawana'],
  },
  {
    id: 'FOR031',
    shortName: 'Tayal Publication',
    fullName: 'Tayal Publication',
    city: 'Meerut',
    tags: [],
    keywords: ['tayal', 'publication', 'pub', 'meerut'],
  },
  {
    id: 'FOR032',
    shortName: 'Universal B/D',
    fullName: 'Universal Book Distributor',
    city: 'Roorkee',
    tags: [],
    keywords: ['universal', 'bd', 'book distributor', 'roorkee'],
  },
  {
    id: 'FOR033',
    shortName: 'Vintage Campus (CSD)',
    fullName: 'Vintage Campus (CSD)',
    city: 'Roorkee',
    tags: ['CSD'],
    keywords: ['vintage', 'campus', 'csd', 'roorkee'],
  },
];

// ─── ENRICH FOR DATABASE WITH EXECUTIVE DATA ─────────────────────────────────
function enrichFORDatabase() {
  return FOR_DATABASE.map(acc => {
    const city = acc.city;
    return {
      ...acc,
      executives: {
        publication: getExecutiveForCityChannel(city, 'publication'),
        cbse: getExecutiveForCityChannel(city, 'cbse'),
        pkn: getExecutiveForCityChannel(city, 'pkn'),
      }
    };
  });
}

const ENRICHED_FOR = enrichFORDatabase();

// ─── GET ALL CITIES ───────────────────────────────────────────────────────────
function getAllCities() {
  const citySet = new Set();
  ENRICHED_FOR.forEach(acc => citySet.add(acc.city));
  EXECUTIVES.forEach(exec => {
    ['publication','cbse','pkn'].forEach(ch => {
      (exec.territories[ch] || []).forEach(c => citySet.add(normaliseCity(c)));
    });
  });
  return [...citySet].sort();
}

// ─── GET ALL CHANNEL CITIES ───────────────────────────────────────────────────
function getCitiesForChannel(channel) {
  const citySet = new Set();
  EXECUTIVES.forEach(exec => {
    (exec.territories[channel] || []).forEach(c => citySet.add(normaliseCity(c)));
  });
  return [...citySet].sort();
}

// ─── EXPORTED GLOBALS ─────────────────────────────────────────────────────────
window.DB = {
  FOR: ENRICHED_FOR,
  EXECUTIVES,
  ABBREVIATIONS,
  expandName,
  normaliseCity,
  getExecutiveForCityChannel,
  getAllCities,
  getCitiesForChannel,
};
