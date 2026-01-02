// Text Analysis for AI Detection
// Uses stylometric analysis, entropy calculation, and pattern detection

interface TextAnalysisResult {
  overallScore: number;
  metrics: {
    entropy: number;
    lexicalDiversity: number;
    sentenceVariance: number;
    burstiness: number;
    perplexityEstimate: number;
  };
  indicators: {
    name: string;
    value: number;
    description: string;
    isAiIndicator: boolean;
  }[];
  confidence: 'low' | 'medium' | 'high';
}

// Calculate Shannon entropy of the text
function calculateEntropy(text: string): number {
  const frequencies: Record<string, number> = {};
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  
  if (words.length === 0) return 0;
  
  words.forEach(word => {
    frequencies[word] = (frequencies[word] || 0) + 1;
  });
  
  let entropy = 0;
  const total = words.length;
  
  Object.values(frequencies).forEach(count => {
    const probability = count / total;
    entropy -= probability * Math.log2(probability);
  });
  
  // Normalize to 0-1 range (typical range is 0-10)
  return Math.min(entropy / 10, 1);
}

// Calculate lexical diversity (Type-Token Ratio)
function calculateLexicalDiversity(text: string): number {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  if (words.length === 0) return 0;
  
  const uniqueWords = new Set(words);
  const ttr = uniqueWords.size / words.length;
  
  // Apply MATTR (Moving Average TTR) approximation for longer texts
  if (words.length > 100) {
    const windowSize = 50;
    let mattr = 0;
    let count = 0;
    
    for (let i = 0; i <= words.length - windowSize; i += 10) {
      const window = words.slice(i, i + windowSize);
      const uniqueInWindow = new Set(window);
      mattr += uniqueInWindow.size / windowSize;
      count++;
    }
    
    return count > 0 ? mattr / count : ttr;
  }
  
  return ttr;
}

// Calculate sentence length variance
function calculateSentenceVariance(text: string): number {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  if (sentences.length < 2) return 0.5;
  
  const lengths = sentences.map(s => s.trim().split(/\s+/).length);
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  
  const variance = lengths.reduce((sum, len) => sum + Math.pow(len - mean, 2), 0) / lengths.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean; // Coefficient of variation
  
  // Normalize: AI tends to have lower variance (more uniform sentence lengths)
  return Math.min(cv / 0.5, 1);
}

// Calculate burstiness (word repetition patterns)
function calculateBurstiness(text: string): number {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  
  if (words.length < 20) return 0.5;
  
  const positions: Record<string, number[]> = {};
  
  words.forEach((word, index) => {
    if (!positions[word]) positions[word] = [];
    positions[word].push(index);
  });
  
  let totalGapVariance = 0;
  let wordCount = 0;
  
  Object.values(positions).forEach(wordPositions => {
    if (wordPositions.length > 2) {
      const gaps = [];
      for (let i = 1; i < wordPositions.length; i++) {
        gaps.push(wordPositions[i] - wordPositions[i - 1]);
      }
      
      const meanGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      const variance = gaps.reduce((sum, gap) => sum + Math.pow(gap - meanGap, 2), 0) / gaps.length;
      
      totalGapVariance += variance / (meanGap * meanGap);
      wordCount++;
    }
  });
  
  // Higher burstiness = more human-like (words cluster in bursts)
  return wordCount > 0 ? Math.min((totalGapVariance / wordCount) / 2, 1) : 0.5;
}

// Estimate perplexity based on n-gram patterns
function estimatePerplexity(text: string): number {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  
  if (words.length < 5) return 0.5;
  
  // Build bigram model
  const bigrams: Record<string, Record<string, number>> = {};
  const unigramCounts: Record<string, number> = {};
  
  for (let i = 0; i < words.length; i++) {
    unigramCounts[words[i]] = (unigramCounts[words[i]] || 0) + 1;
    
    if (i < words.length - 1) {
      if (!bigrams[words[i]]) bigrams[words[i]] = {};
      bigrams[words[i]][words[i + 1]] = (bigrams[words[i]][words[i + 1]] || 0) + 1;
    }
  }
  
  // Calculate cross-entropy
  let logProbSum = 0;
  let count = 0;
  
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i];
    const w2 = words[i + 1];
    
    if (bigrams[w1] && bigrams[w1][w2]) {
      const bigramCount = bigrams[w1][w2];
      const unigramCount = unigramCounts[w1];
      const prob = bigramCount / unigramCount;
      logProbSum -= Math.log2(prob);
      count++;
    }
  }
  
  const crossEntropy = count > 0 ? logProbSum / count : 5;
  const perplexity = Math.pow(2, crossEntropy);
  
  // Normalize: lower perplexity = more predictable = more AI-like
  return Math.min(perplexity / 50, 1);
}

// Detect common AI patterns
function detectAiPatterns(text: string): number {
  const patterns = [
    /\bIn conclusion\b/gi,
    /\bIt's worth noting\b/gi,
    /\bIt is important to\b/gi,
    /\bHowever,\s/gi,
    /\bFurthermore,\s/gi,
    /\bMoreover,\s/gi,
    /\bAdditionally,\s/gi,
    /\bIn summary\b/gi,
    /\bTo summarize\b/gi,
    /\bOverall,\s/gi,
    /\bIn other words\b/gi,
    /\bThat being said\b/gi,
    /\bIt's crucial to\b/gi,
    /\bAs such\b/gi,
    /\bAs a result\b/gi,
    /\bdelve\b/gi,
    /\bmeticulous/gi,
    /\bunderscores\b/gi,
    /\bpivotal\b/gi,
    /\bseamlessly\b/gi,
  ];
  
  const sentences = text.split(/[.!?]+/).length;
  let patternCount = 0;
  
  patterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) patternCount += matches.length;
  });
  
  // Normalize by sentence count
  const patternDensity = sentences > 0 ? patternCount / sentences : 0;
  
  return Math.min(patternDensity * 2, 1);
}

export function analyzeText(text: string): TextAnalysisResult {
  if (!text || text.trim().length < 50) {
    return {
      overallScore: 0,
      metrics: {
        entropy: 0,
        lexicalDiversity: 0,
        sentenceVariance: 0,
        burstiness: 0,
        perplexityEstimate: 0,
      },
      indicators: [],
      confidence: 'low',
    };
  }
  
  const entropy = calculateEntropy(text);
  const lexicalDiversity = calculateLexicalDiversity(text);
  const sentenceVariance = calculateSentenceVariance(text);
  const burstiness = calculateBurstiness(text);
  const perplexityEstimate = estimatePerplexity(text);
  const aiPatterns = detectAiPatterns(text);
  
  // Combine metrics with weights
  // Lower entropy, diversity, variance, burstiness, perplexity = more AI-like
  // Higher AI patterns = more AI-like
  
  const aiScore = (
    (1 - entropy) * 0.15 +
    (1 - lexicalDiversity) * 0.15 +
    (1 - sentenceVariance) * 0.15 +
    (1 - burstiness) * 0.15 +
    (1 - perplexityEstimate) * 0.2 +
    aiPatterns * 0.2
  );
  
  const indicators = [
    {
      name: 'Text Entropy',
      value: entropy,
      description: 'Measures randomness in word distribution. AI text tends to be less random.',
      isAiIndicator: entropy < 0.4,
    },
    {
      name: 'Lexical Diversity',
      value: lexicalDiversity,
      description: 'Ratio of unique words. AI often has lower vocabulary variation.',
      isAiIndicator: lexicalDiversity < 0.5,
    },
    {
      name: 'Sentence Variance',
      value: sentenceVariance,
      description: 'Variation in sentence lengths. AI tends to be more uniform.',
      isAiIndicator: sentenceVariance < 0.3,
    },
    {
      name: 'Burstiness',
      value: burstiness,
      description: 'Word repetition patterns. Humans show bursty word usage.',
      isAiIndicator: burstiness < 0.3,
    },
    {
      name: 'Perplexity',
      value: perplexityEstimate,
      description: 'Text predictability. AI-generated text is often more predictable.',
      isAiIndicator: perplexityEstimate < 0.3,
    },
    {
      name: 'AI Phrase Patterns',
      value: aiPatterns,
      description: 'Common AI writing patterns and transitional phrases.',
      isAiIndicator: aiPatterns > 0.3,
    },
  ];
  
  const wordCount = text.split(/\s+/).length;
  let confidence: 'low' | 'medium' | 'high' = 'low';
  if (wordCount > 500) confidence = 'high';
  else if (wordCount > 200) confidence = 'medium';
  
  return {
    overallScore: Math.min(Math.max(aiScore * 100, 0), 100),
    metrics: {
      entropy,
      lexicalDiversity,
      sentenceVariance,
      burstiness,
      perplexityEstimate,
    },
    indicators,
    confidence,
  };
}
