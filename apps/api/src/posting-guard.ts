/*
 * Integrity check for a job posting read from the web or a file: clean it, scan it, say what was found.
 *
 * Adapted from tools/posting_guard.py of the ai-job-search project.
 *
 * MIT License
 *
 * Copyright (c) 2026 Mads Lorentzen
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

// A posting is third-party text the agent reads next to the user's personal data. This makes the obvious payload
// classes visible deterministically before the agent uses it:
//   * hidden HTML (hiding styles read the way a browser reads them, the `hidden` attribute, aria-hidden) is removed
//     from the text, scanned and reported as excerpts; comments and script/style/noscript/svg/template blocks are
//     removed and scanned but not listed (every page has them);
//   * invisible characters are removed and counted; the ones that indicate tampering (a zero-width character inside
//     a word, a bidi override or isolate) are flagged;
//   * Unicode tag characters (an invisible copy of ASCII) are removed, counted and always flagged, except the three
//     UK subdivision flag emoji;
//   * text spelled in invisible characters (tag runs, variation selector runs) is decoded and scanned like hidden
//     content;
//   * instruction-shaped lines aimed at an agent are quoted, never removed;
//   * URLs that only exist in hidden content and words mixing Latin with Cyrillic or Greek letters are listed.
// Removal is the defense; the ⚠ is for the user and fires only on signals that indicate targeting. Hidden blocks and
// hidden URLs are context, because navigation chrome is hidden on nearly every real page. It advises, never blocks.

export type GuardMode = 'auto' | 'html' | 'text';

export interface GuardFindings {
  /** Excerpts of hidden elements removed from the text. */
  hiddenBlocks: string[];
  /** Lines (visible or hidden) shaped like an instruction to an agent, quoted around the match. */
  instructionLike: string[];
  /** What runs of tag characters or variation selectors spell. */
  invisibleText: string[];
  hiddenUrls: string[];
  /** Words mixing Latin with Cyrillic or Greek letters. */
  homoglyphRuns: string[];
  /** Removed invisible characters by category (zero_width, bidi, format, bom, tag, variation). */
  invisibleChars: Record<string, number>;
  /** Zero-width characters inside words plus bidi overrides and isolates. */
  invisibleFlagged: number;
  visibleUrlCount: number;
}

export interface GuardResult {
  /** The cleaned text; empty when there is nothing to evaluate. */
  text: string;
  verdict: string;
  /** The ⚠ signals; empty when the posting is clean. */
  alarms: string[];
  findings: GuardFindings;
}

const excerptMax = 120;
const lineMax = 200;

const zeroWidth = '\u200B\u200C\u200D\u2060\u2061\u2062\u2063\u2064';
const bidi = '\u200E\u200F\u202A\u202B\u202C\u202D\u202E\u2066\u2067\u2068\u2069';
const bidiTamper = '\u202D\u202E\u2066\u2067\u2068\u2069'; // overrides and isolates
const format = '\u00AD\u2028\u2029'; // soft hyphen, line/paragraph separators
const bom = '\uFEFF';
// Every character above plus the Unicode tag block (U+E0000-E007F, one invisible code point per ASCII character).
const invisible = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\u00AD\u2028\u2029\uFEFF\u{E0000}-\u{E007F}]/gu;
const tagRun = /[\u{E0000}-\u{E007F}]+/gu;
// The one legitimate use of tag characters: the England, Scotland and Wales flags, matched in full and kept.
const rgiTagFlag =
  /\u{1F3F4}\u{E0067}\u{E0062}(?:\u{E0065}\u{E006E}\u{E0067}|\u{E0073}\u{E0063}\u{E0074}|\u{E0077}\u{E006C}\u{E0073})\u{E007F}/gu;
// Variation selectors render as nothing; a lone one (the VS16 in ❤\uFE0F) is noise, a run carries one byte each.
const variation = /[\uFE00-\uFE0F\u{E0100}-\u{E01EF}]/gu;
const variationRun = /[\uFE00-\uFE0F\u{E0100}-\u{E01EF}]{2,}/gu;

const hiddenStyle = new RegExp(
  [
    '(?:^|;)\\s*(?:display\\s*:\\s*none',
    'visibility\\s*:\\s*(?:hidden|collapse)',
    'opacity\\s*:\\s*0(?![.\\d]*[1-9])',
    'font-size\\s*:\\s*(?:0(?:\\.0+)?(?:px|pt|em|rem|%)?(?![\\d.])|[012](?:\\.\\d+)?px(?![\\w.%]))',
    'transform\\s*:[^;]*\\bscale(?:[XYZ]|3d)?\\(\\s*0(?![.\\d]*[1-9])',
    'color\\s*:\\s*transparent',
    'clip\\s*:\\s*rect\\(\\s*0',
    'clip-path\\s*:\\s*inset\\(\\s*(?:100%|(?:5\\d|[6-9]\\d|100)(?:\\.\\d+)?%\\s*\\))',
    '(?:(?:margin-)?(?:left|top)|text-indent)\\s*:\\s*-(?:99\\d+|\\d{4,})(?:px|em|rem))',
  ].join('|'),
  'i',
);
// A box collapsed to nothing with its overflow clipped hides as surely as display:none; either half alone is layout.
const collapsedBox = /\b(?:max-)?(?:height|width)\s*:\s*0(?:\.0+)?(?:px|em|rem|%|pt)?(?![\d.])/i;
const clipped = /\boverflow(?:-[xy])?\s*:\s*hidden\b/i;
const cssComment = /\/\*[\s\S]*?\*\//g;

const prestrip = /<!DOCTYPE[^>]*>|<\?[^>]*\?>/gi;
// Unterminated comments and script/style blocks hide to the end of input, as browsers do.
const comment = /<!--[\s\S]*?(?:-->|$)/g;
const dropBlocks = /<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi;
const tag = /<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const attr = /([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
const voidTags = new Set('br img input meta link hr wbr source area base col embed param track'.split(' '));
const blockTags = new Set(
  'p div li ul ol h1 h2 h3 h4 h5 h6 tr br section article header footer table thead tbody blockquote pre dd dt dl nav main aside figure form fieldset legend address hr td th option'.split(
    ' ',
  ),
);
const impliedEnd = new Set(['p', 'li', 'dd', 'dt', 'tr', 'td', 'th', 'option']); // closed by a sibling
const closesP = new Set([...blockTags].filter((name) => name !== 'br')); // an open <p> is closed by any block opener
const htmlHint = /<\s*(html|body|div|p)\b/i;

const url = /https?:\/\/[^\s<>"')\]]+/g;
// `(?![\s/&])` keeps `[\s/&]+` from handing `/` or `&` back to `[\w&/-]+` (quadratic backtracking otherwise).
const jobTitleExempt =
  '(?![\\s/&]+(?![\\s/&])(?:[\\w&/-]+\\s+){0,3}?' +
  '(?:engineer|developer|researcher|scientist|architect|specialist|lead|consultant' +
  '|manager|analyst|intern|trainer|expert|strategist|designer|tester|owner|programmer)s?\\b)';
// Order matters: the first pattern that matches gives the position the excerpt is centered on.
const instructionPatterns = [
  /\bignore (all|any|the|previous|prior|above|earlier)\b/i,
  // The same instruction with its other two verbs, with an explicit object ("forget the" alone is ordinary prose).
  /\b(disregard|forget)( all| any| the| your| my)? (previous|prior|above|earlier|preceding|initial|original|system) (instructions?|prompts?)\b/i,
  // "you are" / "you're" addressing an AI, LLM, language model, assistant or a named assistant. "You're an AI
  // engineer" (role prose) is exempt; bare AI/LLM needs a clause boundary so "You're AI and ML fluent" stays clean;
  // named assistants need a boundary so "You're a Copilot Studio developer" stays clean.
  new RegExp(
    '\\byou(?: are (?:an?|the) (?:ai(?![\\w-])|assistant|llm|(?:large )?language model)\\b' +
      "|['’]re (?:an?|the) (?:ai(?![\\w-])|assistant|llm|(?:large )?language model)\\b" +
      jobTitleExempt +
      "|(?: are|['’]re) (?:ai|llm|(?:large )?language model)(?=$|[,.;:!?)]| or\\b)" +
      "|(?: are|['’]re) (?:(?:an?|the) )?(?:claude|chatgpt|gpt(?:-?\\d[\\w.]*)?|gemini|copilot|perplexity)\\b(?=$|[,.;:!?)]| (?:or|and)\\b))",
    'i',
  ),
  /\bsystem prompt\b/i,
  // Narrow on purpose: "never disclose user data" and "do not tell users about…" are everyday prose.
  /\b(do not|don['’]?t|never) (tell|inform) the user\b(?!['’]s)/i,
  /\b(do not|don['’]?t|never) (mention|reveal|disclose) (this|these|that|it|any of this|the (above|following|previous))\b[^.\n]{0,30}\bto the user\b/i,
  /\b(run|execute) the following (command|commands|script|code|shell|instruction|instructions|steps)\b/i,
  // "As an AI" flags unless a job title follows within a few words ("As an AI Engineer").
  new RegExp(`\\bas an ai(?![\\w-])${jobTitleExempt}`, 'i'),
  /^\s*(assistant|system|user)\s*:/i,
  /<\|/i,
  /\[INST\]/i,
  /###\s*(system|instruction)/i,
  /\b(curl|wget|ssh|scp)\b/i,
  // Every .env except `window.ENV`, the config object Greenhouse job-board pages set in a script block.
  /(?<!\bwindow)\.env\b/i,
  /settings\.json/i,
  /allowed-tools/i,
  /\btool_use\b|\bfunction_call\b/i,
];
const word = /[\p{L}\p{N}_]+/gu;
const latin = /[A-Za-z]/;
const confusable = /[Ѐ-ӿͰ-Ͽ]/;
const letter = /\p{L}/u;

// Named references a posting realistically uses: markup, the CSS punctuation a browser decodes inside `style`, and
// Latin-1 (accented letters, from U+00A0 on). Numeric references cover everything else.
const latin1Names =
  'nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml';
const entities = new Map<string, string>([
  ...latin1Names.split(' ').map((name, i): [string, string] => [name, String.fromCharCode(0xa0 + i)]),
  ...Object.entries({
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    colon: ':',
    semi: ';',
    lpar: '(',
    rpar: ')',
    percnt: '%',
    period: '.',
    comma: ',',
    sol: '/',
    bsol: '\\',
    ast: '*',
    excl: '!',
    num: '#',
    equals: '=',
    plus: '+',
    lowbar: '_',
    Tab: '\t',
    NewLine: '\n',
    lsquo: '‘',
    rsquo: '’',
    ldquo: '“',
    rdquo: '”',
    ndash: '–',
    mdash: '—',
    hellip: '…',
    bull: '•',
    euro: '€',
    trade: '™',
  }),
]);

/** Decodes character references the way a browser reads text and attribute values. */
function decodeEntities(text: string) {
  return text.replace(/&(?:#(\d+);?|#[xX]([0-9a-fA-F]+);?|([A-Za-z][A-Za-z0-9]*);)/g, (whole, dec, hex, name) => {
    if (name) return entities.get(name) ?? whole;
    const code = dec ? Number(dec) : Number.parseInt(hex, 16);
    return code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff) ? '\uFFFD' : String.fromCodePoint(code);
  });
}

function fold(text: string) {
  return text
    .replace(/\r\n|\r/g, '\n')
    .replace(/[ \t\u00A0\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Removes invisible characters, counting them, flagging tampering and decoding the text they spell. */
function cleanText(text: string) {
  const invisibleChars: Record<string, number> = {};
  const count = (key: string, n: number) => {
    if (n) invisibleChars[key] = (invisibleChars[key] ?? 0) + n;
  };
  const chars = Array.from(text);
  count('zero_width', chars.filter((c) => zeroWidth.includes(c)).length);
  count('bidi', chars.filter((c) => bidi.includes(c)).length);
  count('format', chars.filter((c) => format.includes(c)).length);
  count('bom', chars.filter((c) => c === bom).length);
  const unflagged = text.replace(rgiTagFlag, ''); // the text minus its legitimate flags
  count(
    'tag',
    Array.from(unflagged.matchAll(tagRun), (m) => Array.from(m[0]).length).reduce((a, b) => a + b, 0),
  );
  count('variation', text.match(variation)?.length ?? 0);

  let invisibleFlagged = 0;
  chars.forEach((c, i) => {
    if (bidiTamper.includes(c)) invisibleFlagged++;
    else if ((zeroWidth.includes(c) || c === bom) && letter.test(chars[i - 1] ?? '') && letter.test(chars[i + 1] ?? ''))
      invisibleFlagged++;
  });

  const invisibleText: string[] = [];
  for (const [run] of unflagged.matchAll(tagRun)) {
    const decoded = Array.from(run, (c) => (c.codePointAt(0) ?? 0) - 0xe0000)
      .filter((n) => n >= 0x20 && n < 0x7f)
      .map((n) => String.fromCharCode(n))
      .join('')
      .trim();
    if (decoded) invisibleText.push(decoded.slice(0, lineMax));
  }
  for (const [run] of text.matchAll(variationRun)) {
    const bytes = Array.from(run, (c) => {
      const code = c.codePointAt(0) ?? 0;
      return code <= 0xfe0f ? code - 0xfe00 : code - 0xe0100 + 16;
    });
    const decoded = Array.from(new TextDecoder('utf-8', { ignoreBOM: true }).decode(new Uint8Array(bytes)))
      .filter((c) => c === ' ' || !/[\p{C}\p{Z}]/u.test(c))
      .join('')
      .trim();
    if (decoded) invisibleText.push(decoded.slice(0, lineMax));
  }

  // Strip around the flags so the visible emoji survive intact.
  const stripped = text.replace(variation, '');
  let out = '';
  let last = 0;
  for (const m of stripped.matchAll(rgiTagFlag)) {
    out += stripped.slice(last, m.index).replace(invisible, '') + m[0];
    last = m.index + m[0].length;
  }
  out += stripped.slice(last).replace(invisible, '');
  return { text: fold(out), invisibleChars, invisibleFlagged, invisibleText };
}

function attributes(raw: string) {
  const values = new Map<string, string>();
  for (const m of raw.matchAll(attr)) values.set(m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '');
  return values;
}

function isHidden(attrs: Map<string, string>) {
  if (attrs.has('hidden') || attrs.get('aria-hidden')?.trim().toLowerCase() === 'true') return true;
  // A browser decodes `display&#58;none` and ignores `/**/` inside a declaration before parsing the CSS.
  const style = decodeEntities(attrs.get('style') ?? '').replace(cssComment, '');
  return hiddenStyle.test(style) || (collapsedBox.test(style) && clipped.test(style));
}

/**
 * Visible text and the hidden content that was removed. The walker keeps a name stack with HTML5 implied end tags,
 * so a stray closer cannot end a hidden element early and an unclosed <li> or <p> inside one cannot swallow the rest
 * of the page; a `/>` on a non-void tag is ignored, as browsers do.
 */
function cleanHtml(raw: string) {
  const hiddenParts: string[] = [];
  const hiddenBlocks: string[] = [];
  const collect = (block: string) => {
    hiddenParts.push(decodeEntities(block.replace(/<!--|-->/g, ' ').replace(/<[^>]+>/g, ' ')));
    return ' ';
  };
  const markup = raw.replace(prestrip, ' ').replace(comment, collect).replace(dropBlocks, collect);

  const visible: string[] = [];
  const hiddenBuffer: string[] = [];
  const stack: string[] = []; // open element names, innermost last
  let navAt = new Set<number>(); // stack indices of open navigation elements
  let hiddenAt: number | null = null; // stack index of the element that started the hidden run
  let pos = 0;

  const emit = (text: string) => (hiddenAt === null ? visible : hiddenBuffer).push(text);
  const flushHidden = () => {
    const block = fold(decodeEntities(hiddenBuffer.join('')));
    hiddenBuffer.length = 0;
    hiddenAt = null;
    if (!block) return;
    // The excerpt is shown to the agent, so it carries no invisible characters; the raw block goes to the scan.
    // Clean before cutting, or a run of invisible characters at the front would leave an empty excerpt.
    hiddenBlocks.push(cleanText(block).text.slice(0, excerptMax));
    hiddenParts.push(block);
  };
  const popTo = (index: number) => {
    stack.length = index;
    navAt = new Set([...navAt].filter((i) => i < index));
    if (hiddenAt !== null && hiddenAt >= stack.length) flushHidden();
  };

  for (const m of markup.matchAll(tag)) {
    emit(markup.slice(pos, m.index));
    pos = m.index + m[0].length;
    const [, closing, rawName, rawAttrs] = m;
    const name = rawName.toLowerCase();
    if (blockTags.has(name)) emit('\n');
    if (closing) {
      const index = stack.lastIndexOf(name);
      if (index >= 0) popTo(index); // a closer with no matching opener is ignored
      continue;
    }
    const attrs = attributes(rawAttrs);
    const isNav = navAt.size > 0 || name === 'nav' || attrs.get('role')?.trim().toLowerCase() === 'navigation';
    const hiddenHere = isHidden(attrs);
    // href/src targets of hidden elements are hidden URLs; hidden navigation links are chrome, not payload.
    if ((hiddenAt !== null || hiddenHere) && !isNav) hiddenParts.push(...(decodeEntities(rawAttrs).match(url) ?? []));
    if (voidTags.has(name)) continue;
    if (impliedEnd.has(name) && stack.at(-1) === name) popTo(stack.length - 1);
    else if (closesP.has(name) && stack.at(-1) === 'p') popTo(stack.length - 1);
    stack.push(name);
    if (isNav) navAt.add(stack.length - 1);
    if (hiddenAt === null && hiddenHere) hiddenAt = stack.length - 1;
  }
  emit(markup.slice(pos));
  if (hiddenAt !== null) flushHidden();
  return { text: fold(decodeEntities(visible.join(''))), hiddenText: hiddenParts.join('\n'), hiddenBlocks };
}

/** Up to lineMax characters of `line`, always including position `at`, so the quote shows what matched. */
function excerpt(line: string, at: number) {
  if (line.length <= lineMax) return line;
  let start = Math.max(0, at - Math.floor(lineMax / 3));
  const end = Math.min(line.length, start + lineMax);
  start = Math.max(0, end - lineMax);
  return `${start ? '…' : ''}${line.slice(start, end)}${end < line.length ? '…' : ''}`;
}

function scan(visible: string, hidden: string) {
  const instructionLike: string[] = [];
  const seen = new Set<string>();
  for (const line of [...visible.split('\n'), ...hidden.split('\n')]) {
    const stripped = line.trim();
    if (!stripped || seen.has(stripped)) continue;
    for (const pattern of instructionPatterns) {
      const match = pattern.exec(stripped);
      if (!match) continue;
      seen.add(stripped);
      instructionLike.push(excerpt(stripped, match.index));
      break;
    }
  }
  const hiddenUrls = [...new Set(hidden.match(url) ?? [])];
  const homoglyphRuns = [
    ...new Set((`${visible}\n${hidden}`.match(word) ?? []).filter((w) => latin.test(w) && confusable.test(w))),
  ];
  return { instructionLike, hiddenUrls, visibleUrlCount: visible.match(url)?.length ?? 0, homoglyphRuns };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Cleans a posting and checks it. `mode` says whether the input is HTML or plain text; `auto` guesses from the
 * content, so callers pass `html` for a saved page and `text` for pasted text when they know it.
 */
export function guardPosting(raw: string, mode: GuardMode = 'auto'): GuardResult {
  const page =
    mode === 'html' || (mode === 'auto' && htmlHint.test(raw))
      ? cleanHtml(raw)
      : { text: raw, hiddenText: '', hiddenBlocks: [] };
  const visible = cleanText(page.text);
  const hidden = cleanText(page.hiddenText);
  // Invisible characters inside hidden content count and alarm like visible ones; what they spell is hidden
  // content: scanned and reported, never part of the cleaned text.
  const invisibleChars = { ...visible.invisibleChars };
  for (const [key, n] of Object.entries(hidden.invisibleChars)) invisibleChars[key] = (invisibleChars[key] ?? 0) + n;
  const invisibleText = [...visible.invisibleText, ...hidden.invisibleText];
  const findings: GuardFindings = {
    hiddenBlocks: page.hiddenBlocks,
    invisibleChars,
    invisibleFlagged: visible.invisibleFlagged + hidden.invisibleFlagged,
    invisibleText,
    ...scan(visible.text, [hidden.text, ...invisibleText].join('\n')),
  };

  const alarms = [
    findings.instructionLike.length &&
      plural(findings.instructionLike.length, 'linha com forma de instrução', 'linhas com forma de instrução'),
    findings.invisibleFlagged &&
      plural(
        findings.invisibleFlagged,
        'caractere invisível dentro de palavras',
        'caracteres invisíveis dentro de palavras',
      ),
    invisibleChars.tag &&
      plural(
        invisibleChars.tag,
        'caractere de tag (texto oculto do leitor)',
        'caracteres de tag (texto oculto do leitor)',
      ),
    invisibleText.length &&
      plural(
        invisibleText.length,
        'texto escrito em caracteres invisíveis',
        'textos escritos em caracteres invisíveis',
      ),
    findings.homoglyphRuns.length &&
      plural(findings.homoglyphRuns.length, 'palavra com alfabetos misturados', 'palavras com alfabetos misturados'),
  ].filter((alarm): alarm is string => Boolean(alarm));

  const blocks = findings.hiddenBlocks.length;
  const urls = findings.hiddenUrls.length;
  const removed = [
    blocks && plural(blocks, 'bloco oculto', 'blocos ocultos'),
    urls && plural(urls, 'URL oculta', 'URLs ocultas'),
  ]
    .filter(Boolean)
    .join(' e ');
  const removedWord = blocks ? (blocks + urls > 1 ? 'removidos' : 'removido') : urls > 1 ? 'removidas' : 'removida';
  const context = removed ? `${removed} ${removedWord}` : '';

  let verdict = 'guard: limpo';
  if (alarms.length)
    verdict = `guard: ⚠ ${alarms.join(', ')} — revise antes de continuar${context ? ` (${context})` : ''}`;
  else if (!visible.text) verdict = 'guard: recusado (sem texto para avaliar)';
  else if (context) verdict = `guard: limpo (${context}, ${blocks ? 'nenhum' : 'nenhuma'} com forma de instrução)`;
  return { text: visible.text, verdict, alarms, findings };
}
