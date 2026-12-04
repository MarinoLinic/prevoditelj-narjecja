// Kurirane paradigme za kvarnerski profil. Natuknice su u data/chakavian.json.
// Usp. https://hrcak.srce.hr/clanak/14222 (Kastav, odrazi jata i završno l),
// https://hrcak.srce.hr/en/268247 (kastavska sklonidba i krnji infinitiv),
// https://hrcak.srce.hr/file/238400 (Grobnik, imenički nastavci) i
// https://kastav.poduckun.net/rjecnik/ (leksičke potvrde i primjeri).

function noun(standard, dialect, standardPattern, dialectPattern, standardForms, dialectForms, attributes = {}) {
  return {
    type: 'noun',
    standard: { lemma: standard, pattern: standardPattern, forms: standardForms, ...attributes },
    dialect: { lemma: dialect, pattern: dialectPattern, forms: dialectForms, ...attributes },
  };
}

function verbSide(lemma, present, participle, imperative, forms) {
  return {
    lemma,
    present: present && { pattern: present[0], stem: present[1] },
    participle: participle && { stem: participle[0], masculine: participle[1] },
    imperative,
    forms,
  };
}

function verb(standard, dialect, reflexive = false) {
  return { type: 'verb', standard, dialect, reflexive };
}

function adjective(standard, dialect, standardStem, dialectStem, options = {}) {
  const { standard: standardForms, dialect: dialectForms, standardComparative, dialectComparative, standardSoft, dialectSoft } = options;
  return {
    type: 'adjective',
    standard: {
      lemma: standard, stem: standardStem, pattern: 'standard',
      comparative: standardComparative, soft: standardSoft, forms: standardForms,
    },
    dialect: {
      lemma: dialect, stem: dialectStem, pattern: 'kvarner',
      comparative: dialectComparative, soft: dialectSoft, forms: dialectForms,
    },
  };
}

function pronoun(standard, dialect, standardForms, dialectForms) {
  return {
    type: 'pronoun',
    standard: { lemma: standard, forms: standardForms },
    dialect: { lemma: dialect, forms: dialectForms },
  };
}

export const CHAKAVIAN_GRAMMAR = [
  noun('tisuća', 'hijada', 'a', 'kvarnerA'),
  noun('radnik', 'delavac', 'consonant', undefined, {
    nom_pl: 'radnici', gen_pl: 'radnika', dat_pl: 'radnicima', acc_pl: 'radnike',
    voc_pl: 'radnici', loc_pl: 'radnicima', ins_pl: 'radnicima',
  }, {
    gen_sg: 'delavca', dat_sg: 'delavcu', acc_sg: 'delavca', loc_sg: 'delavci',
    ins_sg: 'delavcen', nom_pl: 'delavci', gen_pl: 'delavci', acc_pl: 'delavce',
  }, { gender: 'm', animate: true }),
  noun('odvjetnik', 'albokat', 'consonant', 'kvarnerConsonant', {
    nom_pl: 'odvjetnici', gen_pl: 'odvjetnika', dat_pl: 'odvjetnicima', acc_pl: 'odvjetnike',
    voc_pl: 'odvjetnici', loc_pl: 'odvjetnicima', ins_pl: 'odvjetnicima',
  }, undefined, { animate: true }),
  {
    type: 'noun',
    standard: {
      lemma: 'pivo', gender: 'n',
      forms: {
        gen_sg: 'piva', dat_sg: 'pivu', acc_sg: 'pivo', loc_sg: 'pivu', ins_sg: 'pivom',
        nom_pl: 'piva', gen_pl: 'piva', acc_pl: 'piva',
      },
    },
    dialect: { lemma: 'bira', pattern: 'kvarnerA' },
  },
  verb(verbSide('željeti', ['i', 'žel'], ['želje', 'želio'], 'želi'),
    verbSide('želet', ['in', 'žel'], ['žele', 'želel'], 'želi')),
  verb(verbSide('dijeliti', ['i', 'dijel'], ['dijeli', 'dijelio'], 'dijeli'),
    verbSide('delit', ['in', 'del'], ['deli', 'delil'], 'deli')),
  verb(verbSide('bježati', ['i', 'bjež'], ['bježa', 'bježao'], 'bježi'),
    verbSide('bežat', ['in', 'bež'], ['beža', 'bežal'], 'beži')),
  verb(verbSide('gorjeti', ['i', 'gor'], ['gorje', 'gorio'], 'gori'),
    verbSide('goret', ['in', 'gor'], ['gore', 'gorel'], 'gori')),
  verb(verbSide('braniti', ['i', 'bran'], ['brani', 'branio'], 'brani'),
    verbSide('branit', ['in', 'bran'], ['brani', 'branil'], 'brani')),
  noun('stol', 'tavola', 'consonant', 'kvarnerA', {
    nom_pl: 'stolovi', gen_pl: 'stolova', dat_pl: 'stolovima', acc_pl: 'stolove',
    voc_pl: 'stolovi', loc_pl: 'stolovima', ins_pl: 'stolovima',
  }),
  noun('torba', 'borša', 'a', 'kvarnerA', undefined, { gen_pl: 'borš' }),
  noun('kuća', 'kuća', 'a', 'kvarnerA', undefined, { nom_sg: 'kuća' }),
  noun('djevojka', 'divojka', 'a', 'kvarnerA', {
    dat_sg: 'djevojci', voc_sg: 'djevojko', loc_sg: 'djevojci', gen_pl: 'djevojaka',
  }, { gen_pl: 'divojak' }, { animate: true }),
  noun('čaša', 'žmuj', 'a', 'kvarnerConsonant', undefined, { ins_sg: 'žmujen', dat_pl: 'žmujen' }),
  noun('susjed', 'sused', 'consonant', 'kvarnerConsonant', undefined, undefined, { animate: true }),
  noun('prijatelj', 'prijatel', 'consonant', 'kvarnerConsonant', { ins_sg: 'prijateljem' },
    { voc_sg: 'prijatel', ins_sg: 'prijatelen', dat_pl: 'prijatelen' }, { animate: true }),
  noun('obitelj', 'familija', undefined, 'kvarnerA', {
    gen_sg: 'obitelji', dat_sg: 'obitelji', acc_sg: 'obitelj', loc_sg: 'obitelji', ins_sg: 'obitelji',
    nom_pl: 'obitelji', gen_pl: 'obitelji', dat_pl: 'obiteljima', acc_pl: 'obitelji', loc_pl: 'obiteljima', ins_pl: 'obiteljima',
  }, undefined, { gender: 'f' }),
  noun('ručnik', 'šugaman', 'consonant', 'kvarnerConsonant', {
    nom_pl: 'ručnici', gen_pl: 'ručnika', dat_pl: 'ručnicima', acc_pl: 'ručnike',
    voc_pl: 'ručnici', loc_pl: 'ručnicima', ins_pl: 'ručnicima',
  }),
  noun('općina', 'komun', 'a', 'kvarnerConsonant'),
  noun('dućan', 'butiga', 'consonant', 'kvarnerA'),
  noun('rajčica', 'pamidor', 'a', 'kvarnerConsonant'),
  noun('barka', 'barka', 'a', 'kvarnerA', {
    dat_sg: ['barci', 'barki'], loc_sg: ['barci', 'barki'], gen_pl: 'baraka',
  }, { gen_pl: 'bark' }),
  noun('otok', 'školj', 'consonant', 'kvarnerConsonant', {
    nom_pl: 'otoci', gen_pl: 'otoka', dat_pl: 'otocima', acc_pl: 'otoke',
    voc_pl: 'otoci', loc_pl: 'otocima', ins_pl: 'otocima',
  }, { ins_sg: 'školjen', dat_pl: 'školjen' }),
  noun('učitelj', 'meštar', 'consonant', undefined, { ins_sg: 'učiteljem' }, {
    gen_sg: 'meštra', dat_sg: 'meštru', acc_sg: 'meštra', loc_sg: 'meštri', ins_sg: 'meštron',
    nom_pl: 'meštri', acc_pl: 'meštre', gen_pl: 'meštar',
  }, { gender: 'm', animate: true }),
  noun('prozor', 'barkun', 'consonant', 'kvarnerConsonant', {
    gen_pl: 'prozora',
  }, { gen_pl: 'barkun' }),
  noun('prozor', 'poneštra', 'consonant', 'kvarnerA', undefined, {
    nom_pl: 'poneštri', acc_pl: 'poneštri', dat_pl: 'poneštran', loc_pl: 'poneštrah', ins_pl: 'poneštrami',
  }),
  noun('ključ', 'kjuč', 'consonant', 'kvarnerConsonant', {
    ins_sg: 'ključem', nom_pl: 'ključevi', gen_pl: 'ključeva', dat_pl: 'ključevima',
    acc_pl: 'ključeve', voc_pl: 'ključevi', loc_pl: 'ključevima', ins_pl: 'ključevima',
  }, { ins_sg: 'kjučen', dat_pl: 'kjučen' }),
  {
    type: 'noun',
    standard: {
      lemma: 'tjedan', gender: 'm',
      forms: {
        gen_sg: 'tjedna', dat_sg: 'tjednu', acc_sg: 'tjedan', loc_sg: 'tjednu', ins_sg: 'tjednom',
        nom_pl: 'tjedni', gen_pl: 'tjedana', acc_pl: 'tjedne', dat_pl: 'tjednima',
        loc_pl: 'tjednima', ins_pl: 'tjednima',
      },
    },
    dialect: { lemma: 'šetemana', pattern: 'kvarnerA', gender: 'f' },
  },
  noun('ruka', 'ruka', 'a', 'kvarnerA', {
    dat_sg: 'ruci', loc_sg: 'ruci', gen_pl: ['ruku', 'ruka'], ins_pl: 'rukama',
  }, { gen_pl: 'ruk', loc_pl: 'rukah', ins_pl: 'rukami' }),
  noun('dan', 'dan', 'consonant', 'kvarnerConsonant', {
    nom_pl: 'dani', gen_pl: 'dana', dat_pl: 'danima', acc_pl: 'dane', loc_pl: 'danima', ins_pl: 'danima',
  }, { nom_pl: ['dni', 'dani'], gen_pl: 'dan', acc_pl: 'dni', count: 'dni' }),
  {
    type: 'noun',
    standard: { lemma: 'knjiga', pattern: 'a', forms: { dat_sg: 'knjizi', loc_sg: 'knjizi' } },
    dialect: {
      lemma: 'libar', gender: 'm',
      forms: {
        gen_sg: 'libra', dat_sg: 'libru', acc_sg: 'libar', loc_sg: 'libri', ins_sg: 'libron',
        nom_pl: 'libri', acc_pl: 'libre', gen_pl: 'libar',
      },
    },
  },
  noun('šećer', 'cukar', 'consonant', undefined, {}, {
    gen_sg: 'cukara', dat_sg: 'cukaru', acc_sg: 'cukar', loc_sg: 'cukari', ins_sg: 'cukaron',
  }, { gender: 'm' }),
  noun('vjetar', 'vetar', undefined, undefined, {
    gen_sg: 'vjetra', dat_sg: 'vjetru', acc_sg: 'vjetar', voc_sg: 'vjetre', loc_sg: 'vjetru', ins_sg: 'vjetrom',
    nom_pl: 'vjetrovi', gen_pl: 'vjetrova', acc_pl: 'vjetrove', loc_pl: 'vjetrovima', ins_pl: 'vjetrovima',
  }, {
    gen_sg: 'vetra', dat_sg: 'vetru', acc_sg: 'vetar', loc_sg: 'vetri', ins_sg: 'vetron',
    nom_pl: 'vetri', gen_pl: 'vetar', acc_pl: 'vetre', loc_pl: 'vetrih', ins_pl: 'vetri',
  }, { gender: 'm' }),
  noun('kamen', 'kamik', 'consonant', undefined, {
    nom_pl: 'kameni', gen_pl: 'kamena', dat_pl: 'kamenima', acc_pl: 'kamene',
  }, { gen_sg: 'kamika', dat_sg: 'kamiku', acc_sg: 'kamik', loc_sg: 'kamiki', ins_sg: 'kamikon' }, { gender: 'm' }),
  noun('mlijeko', 'mleko', undefined, undefined, {
    gen_sg: 'mlijeka', dat_sg: 'mlijeku', acc_sg: 'mlijeko', loc_sg: 'mlijeku', ins_sg: 'mlijekom',
  }, { gen_sg: 'mleka', dat_sg: 'mleku', acc_sg: 'mleko', loc_sg: 'mleki', ins_sg: 'mlekon' }, { gender: 'n' }),
  noun('cvijet', 'cvit', 'consonant', 'kvarnerConsonant', {
    nom_pl: 'cvjetovi', gen_pl: 'cvjetova', dat_pl: 'cvjetovima', acc_pl: 'cvjetove',
    voc_pl: 'cvjetovi', loc_pl: 'cvjetovima', ins_pl: 'cvjetovima',
  }),
  noun('snijeg', 'sneg', undefined, undefined, {
    gen_sg: 'snijega', dat_sg: 'snijegu', acc_sg: 'snijeg', loc_sg: 'snijegu', ins_sg: 'snijegom',
  }, { gen_sg: 'snega', dat_sg: 'snegu', acc_sg: 'sneg', loc_sg: 'snegi', ins_sg: 'snegon' }, { gender: 'm' }),
  noun('dijete', 'dite', undefined, undefined, {
    gen_sg: 'djeteta', dat_sg: 'djetetu', acc_sg: 'dijete', loc_sg: 'djetetu', ins_sg: 'djetetom',
  }, { gen_sg: 'diteta', dat_sg: 'ditetu', acc_sg: 'dite', loc_sg: 'diteti', ins_sg: 'diteton' }, { gender: 'n' }),
  {
    type: 'noun',
    standard: {
      lemma: 'dijete', gender: 'n',
      forms: { gen_sg: 'djeteta', dat_sg: 'djetetu', acc_sg: 'dijete', loc_sg: 'djetetu', ins_sg: 'djetetom' },
    },
    dialect: {
      lemma: 'otrok', gender: 'm', animate: true,
      forms: { gen_sg: 'otroka', dat_sg: 'otroku', acc_sg: 'otroka', loc_sg: 'otroki', ins_sg: 'otrokon' },
    },
  },
  noun('djeca', 'deca', undefined, undefined, {
    nom_sg: null, nom_pl: 'djeca', gen_pl: 'djece', dat_pl: 'djeci', acc_pl: 'djecu', loc_pl: 'djeci', ins_pl: 'djecom',
  }, {
    nom_sg: null, nom_pl: 'deca', gen_pl: 'dece', dat_pl: 'deci', acc_pl: 'decu', loc_pl: 'deci', ins_pl: 'decon',
  }),
  noun('vrata', 'vrata', undefined, undefined, {
    nom_sg: null, nom_pl: 'vrata', gen_pl: 'vrata', dat_pl: 'vratima', acc_pl: 'vrata', loc_pl: 'vratima', ins_pl: 'vratima',
  }, {
    nom_sg: null, nom_pl: 'vrata', gen_pl: 'vrat', dat_pl: 'vraton', acc_pl: 'vrata', loc_pl: 'vratih', ins_pl: 'vrati',
  }, { gender: 'n' }),
  noun('posao', 'posal', undefined, undefined, {
    gen_sg: 'posla', dat_sg: 'poslu', acc_sg: 'posao', loc_sg: 'poslu', ins_sg: 'poslom',
    nom_pl: 'poslovi', gen_pl: 'poslova', acc_pl: 'poslove', ins_pl: 'poslovima',
  }, {
    gen_sg: 'posla', dat_sg: 'poslu', acc_sg: 'posal', loc_sg: 'posli', ins_sg: 'poslon',
    nom_pl: 'posli', gen_pl: 'posli', acc_pl: 'posle', ins_pl: 'posli',
  }, { gender: 'm' }),
  noun('čovjek', 'čovik', undefined, undefined, {
    gen_sg: 'čovjeka', dat_sg: 'čovjeku', acc_sg: 'čovjeka', loc_sg: 'čovjeku', ins_sg: 'čovjekom',
    nom_pl: 'ljudi', acc_pl: 'ljude', gen_pl: 'ljudi', dat_pl: 'ljudima', loc_pl: 'ljudima', ins_pl: 'ljudima',
  }, {
    gen_sg: 'čovika', dat_sg: 'čoviku', acc_sg: 'čovika', loc_sg: 'čoviki', ins_sg: 'čovikon',
    nom_pl: 'judi', acc_pl: 'jude', gen_pl: 'judi', dat_pl: 'juden', loc_pl: 'judih', ins_pl: 'judi',
  }, { gender: 'm', animate: true }),
  {
    type: 'noun',
    standard: {
      lemma: 'vrijeme', gender: 'n',
      forms: { gen_sg: 'vremena', dat_sg: 'vremenu', acc_sg: 'vrijeme', loc_sg: 'vremenu', ins_sg: 'vremenom' },
    },
    dialect: {
      lemma: 'vrime', gender: 'n',
      forms: { gen_sg: 'vrimena', dat_sg: 'vrimenu', acc_sg: 'vrime', loc_sg: 'vrimeni', ins_sg: 'vrimenon' },
    },
  },
  {
    type: 'noun',
    standard: { lemma: 'piće', gender: 'n', forms: { gen_sg: 'pića', dat_sg: 'piću', acc_sg: 'piće', loc_sg: 'piću', ins_sg: 'pićem' } },
    dialect: { lemma: 'piće', gender: 'n', forms: { gen_sg: 'pića', dat_sg: 'piću', acc_sg: 'piće', loc_sg: 'pići', ins_sg: 'pićen' } },
  },
  noun('radio', 'radio', undefined, undefined, { acc_sg: 'radio' }, { acc_sg: 'radio' }, { gender: 'm' }),
  noun('riječ', 'beseda', undefined, 'kvarnerA', {
    gen_sg: 'riječi', dat_sg: 'riječi', acc_sg: 'riječ', voc_sg: 'riječi', loc_sg: 'riječi', ins_sg: ['riječju', 'riječi'],
    nom_pl: 'riječi', gen_pl: 'riječi', dat_pl: 'riječima', acc_pl: 'riječi', voc_pl: 'riječi', loc_pl: 'riječima',
    ins_pl: 'riječima',
  }, undefined, { gender: 'f' }),

  adjective('velik', 'veli', 'velik', 'vel', {
    standardComparative: 'već', dialectComparative: 'već',
    standard: { f_nom_sg: ['velika'], m_gen_sg: ['velikog', 'velikoga'], m_dat_sg: ['velikom', 'velikomu', 'velikome'] },
    dialect: { m_nom_sg: 'veli', m_acc_sg: 'veli', m_gen_sg: 'veloga' },
  }),
  adjective('lijep', 'lep', 'lijep', 'lep', { standardComparative: 'ljepš', dialectComparative: 'lepš' }),
  adjective('bijel', 'bel', 'bijel', 'bel', {
    standard: { m_nom_sg: ['bijel', 'bijeli'] }, dialect: { n_nom_sg: ['belo', 'bilo'] },
  }),
  adjective('malen', 'mići', 'mal', 'mić', {
    standardComparative: 'manj', dialectComparative: 'manj', standard: { m_nom_sg: ['malen', 'mali'] },
    dialectSoft: true,
  }),
  adjective('crn', 'črn', 'crn', 'črn'),
  adjective('mlad', 'mlad', 'mlad', 'mlad', { standardComparative: 'mlađ', dialectComparative: 'mlaj' }),
  adjective('star', 'star', 'star', 'star', { standardComparative: 'starij', dialectComparative: 'starij' }),
  adjective('nov', 'nov', 'nov', 'nov'),
  adjective('pun', 'pun', 'pun', 'pun'),
  adjective('mokar', 'mokar', 'mokr', 'mokr'),
  adjective('susjedni', 'susedni', 'susjedn', 'susedn'),
  adjective('otvoren', 'otprt', 'otvoren', 'otprt'),
  adjective('zatvoren', 'zaprt', 'zatvoren', 'zaprt'),
  adjective('plav', 'plav', 'plav', 'plav'),
  adjective('crven', 'črjen', 'crven', 'črjen'),
  adjective('prošli', 'prošli', 'prošl', 'prošl'),
  adjective('cijeli', 'celi', 'cijel', 'cel'),
  adjective('svaki', 'saki', 'svak', 'sak', {
    standard: { m_nom_sg: 'svaki', m_acc_sg: 'svaki' },
    dialect: { m_nom_sg: 'saki', m_acc_sg: 'saki' },
  }),
  adjective('jedan', 'jen', 'jedn', 'jen', {
    standard: { m_nom_sg: 'jedan', m_acc_sg: 'jedan' },
    dialect: { m_nom_sg: 'jen', m_acc_sg: 'jen' },
  }),
  adjective('jedini', 'jedini', 'jedin', 'jedin'),
  adjective('njegov', 'njigov', 'njegov', 'njigov'),
  adjective('moj', 'moj', 'moj', 'moj', {
    standardSoft: true, dialectSoft: true,
    standard: { m_nom_sg: 'moj', m_acc_sg: 'moj' }, dialect: { m_nom_sg: 'moj', m_acc_sg: 'moj' },
  }),
  adjective('tvoj', 'tvoj', 'tvoj', 'tvoj', {
    standardSoft: true, dialectSoft: true,
    standard: { m_nom_sg: 'tvoj', m_acc_sg: 'tvoj' }, dialect: { m_nom_sg: 'tvoj', m_acc_sg: 'tvoj', f_ins_sg: 'tvojun' },
  }),
  adjective('svoj', 'svoj', 'svoj', 'svoj', {
    standardSoft: true, dialectSoft: true,
    standard: { m_nom_sg: 'svoj', m_acc_sg: 'svoj' }, dialect: { m_nom_sg: 'svoj', m_acc_sg: 'svoj' },
  }),
  adjective('naš', 'naš', 'naš', 'naš', {
    standardSoft: true, dialectSoft: true,
    standard: { m_nom_sg: 'naš', m_acc_sg: 'naš' }, dialect: { m_nom_sg: 'naš', m_acc_sg: 'naš' },
  }),
  adjective('čiji', 'čigov', 'čij', 'čigov', {
    standardSoft: true,
  }),
  pronoun('ja', 'jas', {
    nom_sg: 'ja', gen_sg: 'mene', dat_sg: 'meni', acc_sg: 'mene', loc_sg: 'meni', ins_sg: 'mnom',
  }, { nom_sg: 'jas', gen_sg: 'mene', dat_sg: 'mene', acc_sg: 'mene', loc_sg: 'mene', ins_sg: 'manun' }),
  pronoun('što', 'ča', {
    nom_sg: 'što', gen_sg: 'čega', dat_sg: 'čemu', acc_sg: 'što', loc_sg: 'čemu', ins_sg: 'čime',
  }, { nom_sg: 'ča', gen_sg: 'česa', dat_sg: 'čemu', acc_sg: 'ča', loc_sg: 'čen', ins_sg: 'čin' }),
  pronoun('tko', 'ki', { nom_sg: 'tko', gen_sg: 'koga', dat_sg: 'komu', acc_sg: 'koga', loc_sg: 'kome' }, {
    nom_sg: 'ki', gen_sg: 'kega', dat_sg: 'kemu', acc_sg: 'kega', loc_sg: 'ken',
  }),
  pronoun('ovaj', 'ov', {
    m_nom_sg: 'ovaj', m_acc_sg: 'ovaj', m_acc_sg_live: 'ovoga',
    m_gen_sg: 'ovoga', m_dat_sg: 'ovomu', m_loc_sg: 'ovom', m_ins_sg: 'ovim',
    f_nom_sg: 'ova', f_gen_sg: 'ove', f_dat_sg: 'ovoj', f_acc_sg: 'ovu', f_loc_sg: 'ovoj', f_ins_sg: 'ovom',
    n_nom_sg: 'ovo', n_acc_sg: 'ovo', n_gen_sg: 'ovoga', n_dat_sg: 'ovomu', n_loc_sg: 'ovom', n_ins_sg: 'ovim',
  }, {
    m_nom_sg: 'ov', m_acc_sg: 'ov', m_acc_sg_live: 'ovega',
    m_gen_sg: 'ovega', m_dat_sg: 'ovemu', m_loc_sg: 'oven', m_ins_sg: 'ovin',
    f_nom_sg: 'ova', f_gen_sg: 'ove', f_dat_sg: 'ovoj', f_acc_sg: 'ovu', f_loc_sg: 'ovoj', f_ins_sg: 'ovon',
    n_nom_sg: 'ovo', n_acc_sg: 'ovo', n_gen_sg: 'ovega', n_dat_sg: 'ovemu', n_loc_sg: 'oven', n_ins_sg: 'ovin',
  }),
  {
    ...pronoun('koji', 'ki', {
      m_nom_sg: 'koji', m_acc_sg: 'koji', m_acc_sg_live: 'kojega',
      m_gen_sg: ['kojeg', 'kojega'], m_dat_sg: ['kojem', 'kojemu'], m_loc_sg: ['kojem', 'kojemu'], m_ins_sg: 'kojim',
      f_nom_sg: 'koja', f_gen_sg: 'koje', f_dat_sg: 'kojoj', f_acc_sg: 'koju', f_loc_sg: 'kojoj', f_ins_sg: 'kojom',
      n_nom_sg: 'koje', n_acc_sg: 'koje', n_gen_sg: ['kojeg', 'kojega'], n_loc_sg: ['kojem', 'kojemu'],
      m_nom_pl: 'koji', m_acc_pl: 'koje', m_gen_pl: 'kojih',
      f_nom_pl: 'koje', f_acc_pl: 'koje', f_gen_pl: 'kojih',
      n_nom_pl: 'koja', n_acc_pl: 'koja', n_gen_pl: 'kojih',
    }, {
      m_nom_sg: 'ki', m_acc_sg: 'ki', m_acc_sg_live: 'kega',
      m_gen_sg: 'kega', m_dat_sg: 'kemu', m_loc_sg: 'ken', m_ins_sg: 'kin',
      f_nom_sg: 'ka', f_gen_sg: 'ke', f_dat_sg: 'koj', f_acc_sg: 'ku', f_loc_sg: 'koj', f_ins_sg: 'kun',
      n_nom_sg: 'ko', n_acc_sg: 'ko', n_gen_sg: 'kega', n_loc_sg: 'ken',
      m_nom_pl: 'ki', m_acc_pl: 'ke', m_gen_pl: 'kih',
      f_nom_pl: 'ke', f_acc_pl: 'ke', f_gen_pl: 'kih',
      n_nom_pl: 'ka', n_acc_pl: 'ka', n_gen_pl: 'kih',
    }),
    relative: true,
  },

  verb(verbSide('staviti', ['i', 'stav'], ['stavi', 'stavio'], 'stavi'),
    verbSide('stavit', ['in', 'stav'], ['stavi', 'stavil'], 'stavi')),
  verb(verbSide('raditi', ['i', 'rad'], ['radi', 'radio'], 'radi'),
    verbSide('delat', ['an', 'del'], ['dela', 'delal'], 'delaj')),
  verb(verbSide('šetati', ['a', 'šet'], ['šeta', 'šetao'], 'šetaj'),
    verbSide('špašižat', ['an', 'špašiž'], ['špašiža', 'špašižal'], 'špašižaj')),
  verb(verbSide('prošetati se', ['a', 'prošet'], ['prošeta', 'prošetao'], 'prošetaj'),
    verbSide('špašižat se', ['an', 'špašiž'], ['špašiža', 'špašižal'], 'špašižaj'), true),
  verb(verbSide('plivati', ['a', 'pliv'], ['pliva', 'plivao'], 'plivaj'),
    verbSide('plavat', ['an', 'plav'], ['plava', 'plaval'], 'plavaj')),
  verb(verbSide('učiti', ['i', 'uč'], ['uči', 'učio'], 'uči'),
    verbSide('vadit', ['in', 'vad'], ['vadi', 'vadil'], 'vadi')),
  verb(verbSide('igrati se', ['a', 'igr'], ['igra', 'igrao'], 'igraj'),
    verbSide('jigrat se', ['an', 'jigr'], ['jigra', 'jigral'], 'jigraj'), true),
  verb(verbSide('razljutiti se', ['i', 'razljut'], ['razljuti', 'razljutio'], 'razljuti'),
    verbSide('razjadit se', ['in', 'razjad'], ['razjadi', 'razjadil'], 'razjadi'), true),
  verb(verbSide('naljutiti se', ['i', 'naljut'], ['naljuti', 'naljutio'], 'naljuti'),
    verbSide('razjadit se', ['in', 'razjad'], ['razjadi', 'razjadil'], 'razjadi'), true),
  verb(verbSide('vidjeti', ['i', 'vid'], ['vidje', 'vidio'], 'vidi'),
    verbSide('videt', ['in', 'vid'], ['vide', 'videl'], 'vidi')),
  verb(verbSide('sjediti', ['i', 'sjed'], ['sjedi', 'sjedio'], 'sjedi'),
    verbSide('sedet', ['in', 'sed'], ['sede', 'sedel'], 'sedi')),
  verb(verbSide('popiti', ['e', 'popij'], ['popi', 'popio'], 'popij'),
    verbSide('popit', ['en', 'popij'], ['popi', 'popil'], 'popij')),
  verb(verbSide('učiniti', ['i', 'učin'], ['učini', 'učinio'], 'učini'),
    verbSide('storit', ['in', 'stor'], ['stori', 'storil'], 'stori')),
  verb(verbSide('donijeti', ['e', 'dones'], ['donije', 'donio'], 'donesi'),
    verbSide('prnest', ['en', 'prnes'], ['prnes', 'prnesal'], 'prnesi')),
  verb(verbSide('donositi', ['i', 'donos'], ['donosi', 'donosio'], 'donosi'),
    verbSide('prnašat', ['an', 'prnaš'], ['prnaša', 'prnašal'], 'prnašaj')),
  verb(verbSide('doći', ['e', 'dođ'], ['doš', 'došao'], 'dođi'),
    verbSide('prit', ['en', 'prid'], ['priš', 'prišal'], 'pridi')),
  verb(verbSide('imati', ['a', 'im'], ['ima', 'imao'], 'imaj'),
    verbSide('imet', ['an', 'im'], ['ime', 'imel'], 'imaj')),
  verb(verbSide('otvoriti', ['i', 'otvor'], ['otvori', 'otvorio'], 'otvori'),
    verbSide('otpret', ['en', 'otpr'], ['otpr', 'otprl'], 'otpri')),
  verb(verbSide('zatvoriti', ['i', 'zatvor'], ['zatvori', 'zatvorio'], 'zatvori'),
    verbSide('zapret', ['en', 'zapr'], ['zapr', 'zaprl'], 'zapri')),
  verb(verbSide('reći', null, ['rek', 'rekao'], 'reci'),
    verbSide('reć', null, ['rek', 'rekal'], 'reci')),
  verb(verbSide('čuti', ['e', 'čuj'], ['ču', 'čuo'], 'čuj'),
    verbSide('čut', ['en', 'čuj'], ['ču', 'čul'], 'čuj')),
  verb(verbSide('nositi', ['i', 'nos'], ['nosi', 'nosio'], 'nosi'),
    verbSide('nosit', ['in', 'nos'], ['nosi', 'nosil'], 'nosi')),
  verb(verbSide('prati', ['e', 'per'], ['pra', 'prao'], 'peri'),
    verbSide('prat', ['en', 'per'], ['pra', 'pral'], 'peri')),
  verb(verbSide('oprati', ['e', 'oper'], ['opra', 'oprao'], 'operi'),
    verbSide('oprat', ['en', 'oper'], ['opra', 'opral'], 'operi')),
  verb(verbSide('skuhati', ['a', 'skuh'], ['skuha', 'skuhao'], 'skuhaj'),
    verbSide('skuhat', ['an', 'skuh'], ['skuha', 'skuhal'], 'skuhaj')),
  verb(verbSide('kupiti', ['i', 'kup'], ['kupi', 'kupio'], 'kupi'),
    verbSide('kupit', ['in', 'kup'], ['kupi', 'kupil'], 'kupi')),
  verb(verbSide('dati', ['a', 'd'], ['da', 'dao'], 'daj'), {
    ...verbSide('dat', ['an', 'd'], ['da', 'dal'], 'daj'),
    context: { dan: 'object-clitic' },
  }),
  verb(verbSide('poslati', ['e', 'pošalj'], ['posla', 'poslao'], 'pošalji'),
    verbSide('poslat', ['en', 'pošalj'], ['posla', 'poslal'], 'pošalji')),
  verb(verbSide('pisati', ['e', 'piš'], ['pisa', 'pisao'], 'piši'),
    verbSide('pisat', ['en', 'piš'], ['pisa', 'pisal'], 'piši')),
  // Miletić, s. v. "leh", "Črjenkapica", "nać" i "detelina".
  verb(verbSide('čitati', ['a', 'čit'], ['čita', 'čitao'], 'čitaj'),
    verbSide('čitat', ['an', 'čit'], ['čita', 'čital'], 'čitaj')),
  verb(verbSide('naći', ['e', 'nađ'], null, null, { past_f: 'našla' }),
    verbSide('nać', ['en', 'najd'], null, null, { past_f: 'našla' })),
  verb(verbSide('spavati', ['a', 'spav'], ['spava', 'spavao'], 'spavaj'),
    verbSide('spat', ['in', 'sp'], ['spa', 'spal'], 'spi')),
  verb(verbSide('pjevati', ['a', 'pjev'], ['pjeva', 'pjevao'], 'pjevaj'),
    verbSide('kantat', ['an', 'kant'], ['kanta', 'kantal'], 'kantaj')),
  verb(verbSide('piti', ['e', 'pij'], ['pi', 'pio'], 'pij'),
    verbSide('pit', ['en', 'pij'], ['pi', 'pil'], 'pij')),
  verb(verbSide('živjeti', ['i', 'živ'], ['živje', 'živio'], 'živi'),
    verbSide('živet', ['in', 'živ'], ['žive', 'živel'], 'živi')),
  verb(verbSide('sjesti', ['e', 'sjedn'], ['sje', 'sjeo'], 'sjedni'),
    verbSide('sest', null, ['se', 'sel'], 'sedi')),
  verb(verbSide('početi', ['e', 'počn'], ['poče', 'počeo'], 'počni'),
    verbSide('počet', ['en', 'pošn'], ['pošne', 'pošnel'], 'pošni')),
  verb(verbSide('uzeti', ['e', 'uzm'], ['uze', 'uzeo'], 'uzmi'), {
    ...verbSide('zet', ['en', 'zam'], ['ze', 'zel'], 'zami'),
    context: { zet: 'infinitive' },
  }),
  verb(verbSide('moći', null, ['mog', 'mogao'], null, {
    pres_1sg: 'mogu', pres_2sg: 'možeš', pres_3sg: 'može',
    pres_1pl: 'možemo', pres_2pl: 'možete', pres_3pl: 'mogu',
  }), {
    ...verbSide('moć', ['en', 'mor'], ['mog', 'mogal'], null, { pres_3pl: 'moru' }),
    context: { more: 'modal' },
    modalVerb: true,
  }),
  verb(verbSide('tražiti', ['i', 'traž'], ['traži', 'tražio'], 'traži'),
    verbSide('iskat', null, ['iska', 'iskal'], null)),
  verb(verbSide('smijati se', ['e', 'smij'], ['smija', 'smijao'], 'smij', { pres_3pl: 'smiju' }),
    verbSide('smet se', ['en', 'smej'], ['smeja', 'smejal'], 'smej'), true),
  verb(verbSide('ljutiti se', ['i', 'ljut'], ['ljuti', 'ljutio'], 'ljuti'),
    verbSide('jadit se', ['in', 'jad'], ['jadi', 'jadil'], 'jadi'), true),
  verb(verbSide('jesti', null, ['je', 'jeo'], 'jedi', {
    pres_1sg: 'jedem', pres_2sg: 'jedeš', pres_3sg: 'jede', pres_1pl: 'jedemo', pres_2pl: 'jedete', pres_3pl: 'jedu',
  }), verbSide('jist', null, ['ji', 'jil'], 'ji', {
    pres_1sg: 'jin', pres_2sg: 'jiš', pres_3sg: 'ji', pres_1pl: 'jimo', pres_2pl: 'jite', pres_3pl: 'jidu',
  })),
  verb(verbSide('ići', ['e', 'id'], ['iš', 'išao'], 'idi', {
    past_f: 'išla', past_n: 'išlo', past_mpl: 'išli', past_fpl: 'išle', past_npl: 'išla',
  }), verbSide('poć', null, null, null, {
    pres_1sg: 'gren', pres_2sg: 'greš', pres_3sg: 'gre', pres_1pl: 'gremo', pres_2pl: 'grete', pres_3pl: 'gredu',
    past_m: 'šal', past_f: 'šla', past_n: 'šlo', past_mpl: 'šli', past_fpl: 'šle', past_npl: 'šla',
    imp_2sg: 'hodi', imp_1pl: 'hodimo', imp_2pl: 'hodite',
  })),
  verb(verbSide('biti', null, ['bi', 'bio'], 'budi', { neg_1sg: 'nisam' }),
    verbSide('bit', null, ['bi', 'bil'], 'budi', { neg_1sg: 'nisan' })),
  noun('čovjek', 'čovek', 'consonant', 'kvarnerConsonant', {
    nom_pl: 'ljudi', gen_pl: 'ljudi', dat_pl: 'ljudima', acc_pl: 'ljude',
    voc_pl: 'ljudi', loc_pl: 'ljudima', ins_pl: 'ljudima',
  }, {
    nom_pl: 'judi', gen_pl: 'judi', dat_pl: 'juden', acc_pl: 'jude',
    voc_pl: 'judi', loc_pl: 'judih', ins_pl: 'judi',
  }, { animate: true }),
  {
    type: 'verb', auxiliary: true,
    standard: { lemma: '', forms: { pres_1sg: ['sam', 'jesam'] } },
    dialect: { lemma: '', forms: { pres_1sg: 'san' } },
  },
];
