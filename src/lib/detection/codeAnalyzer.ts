// Code Analysis for AI Detection
// Uses AST-like pattern analysis, token entropy, and code style metrics

interface CodeAnalysisResult {
  overallScore: number;
  language: string;
  metrics: {
    commentRatio: number;
    namingConsistency: number;
    structureComplexity: number;
    patternScore: number;
    tokenEntropy: number;
  };
  indicators: {
    name: string;
    value: number;
    description: string;
    isAiIndicator: boolean;
  }[];
  confidence: 'low' | 'medium' | 'high';
}

// Detect programming language
function detectLanguage(code: string): string {
  const patterns: Record<string, RegExp[]> = {
    python: [/\bdef\s+\w+\s*\(/, /\bimport\s+\w+/, /\bclass\s+\w+:/, /:\s*$/m, /\bself\./],
    javascript: [/\bfunction\s+\w*\s*\(/, /\bconst\s+\w+/, /\blet\s+\w+/, /=>\s*{?/, /\bclass\s+\w+\s*{/],
    typescript: [/:\s*(string|number|boolean|any)\b/, /\binterface\s+\w+/, /\btype\s+\w+\s*=/, /<\w+>/],
    java: [/\bpublic\s+(class|static|void)/, /\bprivate\s+\w+/, /\bSystem\.out\./, /\bimport\s+java\./],
    cpp: [/#include\s*</, /\bstd::/, /\bint\s+main\s*\(/, /\bcout\s*<</, /\bvector</],
    csharp: [/\bnamespace\s+\w+/, /\busing\s+System/, /\bpublic\s+(class|static|void)/, /\bConsole\.Write/],
    rust: [/\bfn\s+\w+/, /\blet\s+mut\s+/, /\bimpl\s+\w+/, /\b(pub|mod|use)\s+/, /->.*{/],
    go: [/\bfunc\s+\w*\s*\(/, /\bpackage\s+\w+/, /\bimport\s*\(/, /\btype\s+\w+\s+struct/],
  };
  
  let maxScore = 0;
  let detectedLang = 'unknown';
  
  Object.entries(patterns).forEach(([lang, regexes]) => {
    const score = regexes.reduce((sum, regex) => {
      const matches = code.match(regex);
      return sum + (matches ? matches.length : 0);
    }, 0);
    
    if (score > maxScore) {
      maxScore = score;
      detectedLang = lang;
    }
  });
  
  return detectedLang;
}

// Calculate comment ratio
function calculateCommentRatio(code: string): number {
  const lines = code.split('\n');
  let commentLines = 0;
  let codeLines = 0;
  let inBlockComment = false;
  
  lines.forEach(line => {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('/*') || trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
      inBlockComment = true;
    }
    
    if (inBlockComment || trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('*')) {
      commentLines++;
    } else if (trimmed.length > 0) {
      codeLines++;
    }
    
    if (trimmed.endsWith('*/') || trimmed.endsWith('"""') || trimmed.endsWith("'''")) {
      inBlockComment = false;
    }
  });
  
  const total = commentLines + codeLines;
  return total > 0 ? commentLines / total : 0;
}

// Analyze naming consistency
function analyzeNamingConsistency(code: string): number {
  const variablePatterns = {
    camelCase: /\b[a-z][a-zA-Z0-9]*\b/g,
    snake_case: /\b[a-z]+_[a-z_0-9]+\b/g,
    PascalCase: /\b[A-Z][a-zA-Z0-9]*\b/g,
    UPPER_CASE: /\b[A-Z][A-Z_0-9]+\b/g,
  };
  
  const counts: Record<string, number> = {};
  
  Object.entries(variablePatterns).forEach(([style, pattern]) => {
    const matches = code.match(pattern);
    counts[style] = matches ? matches.length : 0;
  });
  
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return 0.5;
  
  // Find dominant style
  const maxCount = Math.max(...Object.values(counts));
  const consistency = maxCount / total;
  
  return consistency;
}

// Analyze structural complexity
function analyzeStructureComplexity(code: string): number {
  const lines = code.split('\n');
  const indentLevels: number[] = [];
  
  lines.forEach(line => {
    if (line.trim().length > 0) {
      const leadingSpaces = line.match(/^(\s*)/)?.[1]?.length || 0;
      const indentLevel = Math.floor(leadingSpaces / 2);
      indentLevels.push(indentLevel);
    }
  });
  
  if (indentLevels.length < 5) return 0.5;
  
  // Calculate variance in indentation
  const mean = indentLevels.reduce((a, b) => a + b, 0) / indentLevels.length;
  const variance = indentLevels.reduce((sum, level) => sum + Math.pow(level - mean, 2), 0) / indentLevels.length;
  
  // Also check for depth transitions
  let transitions = 0;
  for (let i = 1; i < indentLevels.length; i++) {
    if (indentLevels[i] !== indentLevels[i - 1]) transitions++;
  }
  
  const transitionRate = transitions / indentLevels.length;
  
  // Combine metrics
  const complexity = (variance / 4 + transitionRate) / 2;
  
  return Math.min(complexity, 1);
}

// Detect AI code patterns
function detectAiCodePatterns(code: string): number {
  const patterns = [
    // Overly descriptive variable names
    /\b(result|output|value|data|item|element|index|count|temp|arr|obj)\b/gi,
    // Generic function comments
    /\/\/\s*(TODO|FIXME|NOTE|Helper|Function|Method|Returns|Parameters)/gi,
    // Boilerplate patterns
    /\btry\s*{\s*\n\s*\/\/.*\n\s*}\s*catch/gi,
    // Common AI formatting
    /\/\/\s*[A-Z][a-z]+\s+[a-z]+\s*$/gm,
    // Sequential variable declarations
    /(const|let|var)\s+\w+\s*=.*;\s*\n\s*(const|let|var)\s+\w+\s*=.*;\s*\n\s*(const|let|var)/gi,
  ];
  
  let patternScore = 0;
  const lines = code.split('\n').length;
  
  patterns.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches) patternScore += matches.length;
  });
  
  return Math.min(patternScore / (lines / 2), 1);
}

// Calculate token entropy
function calculateTokenEntropy(code: string): number {
  // Tokenize code
  const tokens = code.match(/\b\w+\b|[^\w\s]/g) || [];
  
  if (tokens.length < 20) return 0.5;
  
  const frequencies: Record<string, number> = {};
  tokens.forEach(token => {
    frequencies[token] = (frequencies[token] || 0) + 1;
  });
  
  let entropy = 0;
  const total = tokens.length;
  
  Object.values(frequencies).forEach(count => {
    const probability = count / total;
    entropy -= probability * Math.log2(probability);
  });
  
  // Normalize
  return Math.min(entropy / 8, 1);
}

// Analyze function/method length uniformity
function analyzeBlockUniformity(code: string): number {
  // Match function/method blocks
  const blockPatterns = [
    /function\s*\w*\s*\([^)]*\)\s*{[^}]*}/g,
    /\w+\s*=\s*\([^)]*\)\s*=>\s*{[^}]*}/g,
    /def\s+\w+[^:]*:[^]*?(?=\ndef|\Z)/g,
  ];
  
  const blockLengths: number[] = [];
  
  blockPatterns.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches) {
      matches.forEach(match => {
        blockLengths.push(match.split('\n').length);
      });
    }
  });
  
  if (blockLengths.length < 2) return 0.5;
  
  const mean = blockLengths.reduce((a, b) => a + b, 0) / blockLengths.length;
  const variance = blockLengths.reduce((sum, len) => sum + Math.pow(len - mean, 2), 0) / blockLengths.length;
  const cv = Math.sqrt(variance) / mean;
  
  // Lower variance = more AI-like
  return cv;
}

export function analyzeCode(code: string): CodeAnalysisResult {
  if (!code || code.trim().length < 50) {
    return {
      overallScore: 0,
      language: 'unknown',
      metrics: {
        commentRatio: 0,
        namingConsistency: 0,
        structureComplexity: 0,
        patternScore: 0,
        tokenEntropy: 0,
      },
      indicators: [],
      confidence: 'low',
    };
  }
  
  const language = detectLanguage(code);
  const commentRatio = calculateCommentRatio(code);
  const namingConsistency = analyzeNamingConsistency(code);
  const structureComplexity = analyzeStructureComplexity(code);
  const patternScore = detectAiCodePatterns(code);
  const tokenEntropy = calculateTokenEntropy(code);
  const blockUniformity = analyzeBlockUniformity(code);
  
  // AI indicators:
  // - High comment ratio (AI tends to over-comment)
  // - High naming consistency (AI is more uniform)
  // - Low structure complexity (AI follows simpler patterns)
  // - High pattern score (AI uses common patterns)
  // - Lower token entropy
  
  const aiScore = (
    (commentRatio > 0.3 ? 0.15 : commentRatio * 0.15 / 0.3) +
    namingConsistency * 0.15 +
    (1 - structureComplexity) * 0.15 +
    patternScore * 0.2 +
    (1 - tokenEntropy) * 0.2 +
    (1 - blockUniformity) * 0.15
  );
  
  const indicators = [
    {
      name: 'Comment Density',
      value: commentRatio,
      description: 'Ratio of comments to code. AI often over-comments with generic descriptions.',
      isAiIndicator: commentRatio > 0.3,
    },
    {
      name: 'Naming Consistency',
      value: namingConsistency,
      description: 'Consistency in variable/function naming style. AI tends to be very consistent.',
      isAiIndicator: namingConsistency > 0.7,
    },
    {
      name: 'Structure Complexity',
      value: structureComplexity,
      description: 'Code structural complexity. Human code often has more varied structure.',
      isAiIndicator: structureComplexity < 0.3,
    },
    {
      name: 'Generic Patterns',
      value: patternScore,
      description: 'Common AI coding patterns and boilerplate usage.',
      isAiIndicator: patternScore > 0.3,
    },
    {
      name: 'Token Entropy',
      value: tokenEntropy,
      description: 'Diversity in code tokens. AI-generated code can be more predictable.',
      isAiIndicator: tokenEntropy < 0.4,
    },
    {
      name: 'Block Uniformity',
      value: 1 - blockUniformity,
      description: 'Uniformity in function/method lengths. AI tends to create similar-sized blocks.',
      isAiIndicator: blockUniformity < 0.3,
    },
  ];
  
  const lines = code.split('\n').length;
  let confidence: 'low' | 'medium' | 'high' = 'low';
  if (lines > 100) confidence = 'high';
  else if (lines > 30) confidence = 'medium';
  
  return {
    overallScore: Math.min(Math.max(aiScore * 100, 0), 100),
    language,
    metrics: {
      commentRatio,
      namingConsistency,
      structureComplexity,
      patternScore,
      tokenEntropy,
    },
    indicators,
    confidence,
  };
}
