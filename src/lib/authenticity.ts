const FIRST_PERSON_WORDS = new Set(['i', 'me', 'my', 'mine', 'we', 'our'])

const EMOTIONAL_WORDS = new Set([
  'love',
  'hate',
  'awesome',
  'terrible',
  'disappointed',
  'thrilled',
  'horrible',
  'best',
])

const GENERIC_PHRASES = [
  'happy with purchase',
  'highly recommend',
  'value for money',
  'great product',
  'good quality',
  'as described',
  'must buy',
]

const NUMBER_WORDS = new Set([
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
  'hundred',
  'thousand',
  'million',
])

const COMMON_ADJECTIVES = new Set([
  'able', 'accurate', 'affordable', 'amazing', 'annoying', 'attractive', 'authentic',
  'average', 'awesome', 'awful', 'bad', 'basic', 'beautiful', 'best', 'better', 'big',
  'boring', 'bright', 'brilliant', 'broken', 'bulky', 'busy', 'calm', 'careful', 'cheap',
  'clean', 'clear', 'clever', 'clunky', 'cold', 'comfortable', 'compact', 'complete',
  'confusing', 'consistent', 'convenient', 'cool', 'crisp', 'cute', 'damaged', 'dark',
  'decent', 'deep', 'defective', 'delicate', 'different', 'difficult', 'dirty',
  'disappointing', 'durable', 'easy', 'effective', 'efficient', 'elegant', 'empty',
  'enjoyable', 'enough', 'excellent', 'exciting', 'expensive', 'extra', 'fabulous',
  'fair', 'fake', 'fantastic', 'fast', 'fine', 'firm', 'flat', 'flimsy', 'fresh',
  'friendly', 'full', 'funny', 'generous', 'gentle', 'genuine', 'giant', 'glad',
  'glossy', 'good', 'gorgeous', 'great', 'happy', 'hard', 'harsh', 'healthy', 'heavy',
  'helpful', 'high', 'honest', 'horrible', 'hot', 'huge', 'ideal', 'important',
  'impressive', 'incredible', 'inexpensive', 'interesting', 'large', 'late', 'light',
  'lightweight', 'loud', 'lovely', 'low', 'loyal', 'lucky', 'magnificent', 'major',
  'massive', 'messy', 'mild', 'mini', 'modern', 'narrow', 'natural', 'neat', 'new',
  'nice', 'noisy', 'normal', 'obvious', 'odd', 'old', 'ordinary', 'original', 'outstanding',
  'overall', 'perfect', 'pleasant', 'poor', 'popular', 'portable', 'positive', 'powerful',
  'practical', 'premium', 'pretty', 'quick', 'quiet', 'rare', 'real', 'realistic',
  'reasonable', 'reliable', 'remarkable', 'rich', 'rigid', 'rough', 'round', 'sad',
  'safe', 'satisfied', 'sharp', 'shiny', 'short', 'silent', 'simple', 'sleek', 'slim',
  'slow', 'small', 'smart', 'smooth', 'soft', 'solid', 'special', 'spectacular', 'speedy',
  'spicy', 'stale', 'steady', 'stiff', 'strange', 'strong', 'sturdy', 'stylish',
  'super', 'superb', 'sure', 'sweet', 'tall', 'tasty', 'terrible', 'thick', 'thin',
  'tidy', 'tight', 'tiny', 'tough', 'true', 'typical', 'ugly', 'unbelievable',
  'uncomfortable', 'unique', 'unusable', 'useful', 'usual', 'valuable', 'warm', 'weak',
  'weird', 'wet', 'wide', 'wonderful', 'wooden', 'worse', 'worst', 'worth', 'wrong',
  'young',
])

export type Verdict = 'Genuine' | 'Likely genuine' | 'Potentially fake'

export type HighlightKind = 'none' | 'raise' | 'lower'

export interface HighlightSegment {
  text: string
  kind: HighlightKind
}

export interface AuthenticityResult {
  score: number
  verdict: Verdict
  counts: {
    firstPerson: number
    numbers: number
    adjectives: number
    genericPhrases: number
    emotional: number
  }
  segments: HighlightSegment[]
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function analyzeReview(text: string): AuthenticityResult {
  const lower = text.toLowerCase()

  const phraseRanges: Array<{ start: number; end: number }> = []
  let genericPhrases = 0

  for (const phrase of GENERIC_PHRASES) {
    const pattern = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, 'gi')
    let match = pattern.exec(text)
    while (match !== null) {
      genericPhrases += 1
      phraseRanges.push({ start: match.index, end: match.index + match[0].length })
      match = pattern.exec(text)
    }
  }

  let firstPerson = 0
  let numbers = 0
  let adjectives = 0
  let emotional = 0

  const wordRegex = /[a-zA-Z]+|\d+(?:\.\d+)?/g
  const tokenRanges: Array<{ start: number; end: number; kind: HighlightKind }> = []

  let tokenMatch = wordRegex.exec(text)
  while (tokenMatch !== null) {
    const raw = tokenMatch[0]
    const normalized = raw.toLowerCase()
    let raised = false
    let lowered = false

    if (FIRST_PERSON_WORDS.has(normalized)) {
      firstPerson += 1
      raised = true
    }

    if (/^\d+(?:\.\d+)?$/.test(raw) || NUMBER_WORDS.has(normalized)) {
      numbers += 1
      raised = true
    }

    if (COMMON_ADJECTIVES.has(normalized)) {
      adjectives += 1
      lowered = true
    }

    if (EMOTIONAL_WORDS.has(normalized)) {
      emotional += 1
      lowered = true
    }

    if (raised) {
      tokenRanges.push({
        start: tokenMatch.index,
        end: tokenMatch.index + raw.length,
        kind: 'raise',
      })
    } else if (lowered) {
      tokenRanges.push({
        start: tokenMatch.index,
        end: tokenMatch.index + raw.length,
        kind: 'lower',
      })
    }

    tokenMatch = wordRegex.exec(text)
  }

  const rawScore =
    50 +
    2 * Math.min(firstPerson, 5) +
    5 * Math.min(numbers, 3) -
    1 * Math.min(adjectives, 10) -
    3 * Math.min(genericPhrases, 5) -
    2 * Math.min(emotional, 5)

  const score = Math.max(0, Math.min(100, rawScore))
  const verdict: Verdict =
    score >= 70 ? 'Genuine' : score >= 40 ? 'Likely genuine' : 'Potentially fake'

  // Build non-overlapping highlight segments (phrase spans win over individual tokens)
  const marks: HighlightKind[] = new Array<HighlightKind>(text.length).fill('none')

  for (const token of tokenRanges) {
    for (let i = token.start; i < token.end; i += 1) {
      marks[i] = token.kind
    }
  }
  for (const phrase of phraseRanges) {
    for (let i = phrase.start; i < phrase.end; i += 1) {
      marks[i] = 'lower'
    }
  }

  const segments: HighlightSegment[] = []
  if (text.length > 0) {
    let segStart = 0
    let currentKind = marks[0]
    for (let i = 1; i <= text.length; i += 1) {
      if (i === text.length || marks[i] !== currentKind) {
        segments.push({ text: text.slice(segStart, i), kind: currentKind })
        segStart = i
        currentKind = marks[i]
      }
    }
  }

  // Keep `lower` unused notice clean if someone ever inspects empty text
  void lower

  return {
    score,
    verdict,
    counts: { firstPerson, numbers, adjectives, genericPhrases, emotional },
    segments,
  }
}
