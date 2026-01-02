// Image Analysis for AI Detection
// Uses pixel pattern analysis, artifact detection, and frequency domain estimation

interface ImageAnalysisResult {
  overallScore: number;
  metrics: {
    noiseConsistency: number;
    edgeSharpness: number;
    colorDistribution: number;
    textureUniformity: number;
    artifactScore: number;
  };
  indicators: {
    name: string;
    value: number;
    description: string;
    isAiIndicator: boolean;
  }[];
  confidence: 'low' | 'medium' | 'high';
  dimensions: { width: number; height: number };
}

// Analyze color histogram distribution
function analyzeColorDistribution(imageData: ImageData): number {
  const data = imageData.data;
  const histogramR: number[] = new Array(256).fill(0);
  const histogramG: number[] = new Array(256).fill(0);
  const histogramB: number[] = new Array(256).fill(0);
  
  for (let i = 0; i < data.length; i += 4) {
    histogramR[data[i]]++;
    histogramG[data[i + 1]]++;
    histogramB[data[i + 2]]++;
  }
  
  // Calculate entropy for each channel
  const totalPixels = data.length / 4;
  let entropyR = 0, entropyG = 0, entropyB = 0;
  
  for (let i = 0; i < 256; i++) {
    if (histogramR[i] > 0) {
      const p = histogramR[i] / totalPixels;
      entropyR -= p * Math.log2(p);
    }
    if (histogramG[i] > 0) {
      const p = histogramG[i] / totalPixels;
      entropyG -= p * Math.log2(p);
    }
    if (histogramB[i] > 0) {
      const p = histogramB[i] / totalPixels;
      entropyB -= p * Math.log2(p);
    }
  }
  
  // Average and normalize (max entropy is 8 for 256 bins)
  const avgEntropy = (entropyR + entropyG + entropyB) / 3;
  return Math.min(avgEntropy / 8, 1);
}

// Analyze edge sharpness
function analyzeEdgeSharpness(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  let edgeStrength = 0;
  let edgeCount = 0;
  
  // Simple Sobel-like edge detection
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      const idxLeft = (y * width + (x - 1)) * 4;
      const idxRight = (y * width + (x + 1)) * 4;
      const idxTop = ((y - 1) * width + x) * 4;
      const idxBottom = ((y + 1) * width + x) * 4;
      
      // Calculate gradient magnitude using grayscale approximation
      const gx = Math.abs(
        (data[idxRight] + data[idxRight + 1] + data[idxRight + 2]) / 3 -
        (data[idxLeft] + data[idxLeft + 1] + data[idxLeft + 2]) / 3
      );
      const gy = Math.abs(
        (data[idxBottom] + data[idxBottom + 1] + data[idxBottom + 2]) / 3 -
        (data[idxTop] + data[idxTop + 1] + data[idxTop + 2]) / 3
      );
      
      const gradient = Math.sqrt(gx * gx + gy * gy);
      if (gradient > 20) {
        edgeStrength += gradient;
        edgeCount++;
      }
    }
  }
  
  if (edgeCount === 0) return 0.5;
  
  // Normalize average edge strength
  const avgEdgeStrength = edgeStrength / edgeCount;
  return Math.min(avgEdgeStrength / 100, 1);
}

// Analyze noise consistency
function analyzeNoiseConsistency(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  const blockSize = 16;
  const noiseVariances: number[] = [];
  
  // Analyze noise in blocks
  for (let by = 0; by < height - blockSize; by += blockSize) {
    for (let bx = 0; bx < width - blockSize; bx += blockSize) {
      const blockPixels: number[] = [];
      
      for (let y = by; y < by + blockSize && y < height; y++) {
        for (let x = bx; x < bx + blockSize && x < width; x++) {
          const idx = (y * width + x) * 4;
          const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          blockPixels.push(gray);
        }
      }
      
      // Calculate local variance
      const mean = blockPixels.reduce((a, b) => a + b, 0) / blockPixels.length;
      const variance = blockPixels.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / blockPixels.length;
      noiseVariances.push(variance);
    }
  }
  
  if (noiseVariances.length < 4) return 0.5;
  
  // Consistency is measured by variance of variances
  const meanVar = noiseVariances.reduce((a, b) => a + b, 0) / noiseVariances.length;
  const varOfVar = noiseVariances.reduce((sum, v) => sum + Math.pow(v - meanVar, 2), 0) / noiseVariances.length;
  
  // Lower variance of variance = more consistent noise = more AI-like
  const normalizedConsistency = 1 - Math.min(varOfVar / 10000, 1);
  return normalizedConsistency;
}

// Analyze texture uniformity
function analyzeTextureUniformity(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  const patchSize = 32;
  const textures: number[] = [];
  
  for (let py = 0; py < height - patchSize; py += patchSize) {
    for (let px = 0; px < width - patchSize; px += patchSize) {
      let localVariation = 0;
      
      for (let y = py; y < py + patchSize - 1 && y < height - 1; y++) {
        for (let x = px; x < px + patchSize - 1 && x < width - 1; x++) {
          const idx = (y * width + x) * 4;
          const idxRight = (y * width + (x + 1)) * 4;
          const idxBottom = ((y + 1) * width + x) * 4;
          
          const current = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          const right = (data[idxRight] + data[idxRight + 1] + data[idxRight + 2]) / 3;
          const bottom = (data[idxBottom] + data[idxBottom + 1] + data[idxBottom + 2]) / 3;
          
          localVariation += Math.abs(current - right) + Math.abs(current - bottom);
        }
      }
      
      textures.push(localVariation);
    }
  }
  
  if (textures.length < 4) return 0.5;
  
  const meanTexture = textures.reduce((a, b) => a + b, 0) / textures.length;
  const textureVariance = textures.reduce((sum, t) => sum + Math.pow(t - meanTexture, 2), 0) / textures.length;
  
  // Normalize: low variance = uniform texture = possibly AI
  return 1 - Math.min(textureVariance / (meanTexture * meanTexture + 1), 1);
}

// Detect common AI artifacts
function detectArtifacts(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  let artifactScore = 0;
  
  // Check for repeating patterns
  const patchHashes: Map<string, number> = new Map();
  const patchSize = 8;
  
  for (let y = 0; y < height - patchSize; y += patchSize / 2) {
    for (let x = 0; x < width - patchSize; x += patchSize / 2) {
      let hash = '';
      for (let py = y; py < y + patchSize && py < height; py += 2) {
        for (let px = x; px < x + patchSize && px < width; px += 2) {
          const idx = (py * width + px) * 4;
          const gray = Math.floor((data[idx] + data[idx + 1] + data[idx + 2]) / 3 / 32);
          hash += gray.toString(16);
        }
      }
      patchHashes.set(hash, (patchHashes.get(hash) || 0) + 1);
    }
  }
  
  // Count repeated patches
  let repeatedPatches = 0;
  patchHashes.forEach(count => {
    if (count > 2) repeatedPatches += count - 2;
  });
  
  const totalPatches = patchHashes.size;
  artifactScore = Math.min(repeatedPatches / (totalPatches + 1), 1);
  
  return artifactScore;
}

export async function analyzeImage(file: File): Promise<ImageAnalysisResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }
    
    img.onload = () => {
      // Scale down large images for performance
      const maxSize = 512;
      let width = img.width;
      let height = img.height;
      
      if (width > maxSize || height > maxSize) {
        const scale = maxSize / Math.max(width, height);
        width = Math.floor(width * scale);
        height = Math.floor(height * scale);
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      const imageData = ctx.getImageData(0, 0, width, height);
      
      const colorDistribution = analyzeColorDistribution(imageData);
      const edgeSharpness = analyzeEdgeSharpness(imageData, width, height);
      const noiseConsistency = analyzeNoiseConsistency(imageData, width, height);
      const textureUniformity = analyzeTextureUniformity(imageData, width, height);
      const artifactScore = detectArtifacts(imageData, width, height);
      
      // AI indicators:
      // - Low color distribution entropy
      // - Unusual edge sharpness patterns
      // - Highly consistent noise
      // - Uniform textures
      // - Presence of repeating artifacts
      
      const aiScore = (
        (1 - colorDistribution) * 0.15 +
        (edgeSharpness > 0.7 ? 0.2 : edgeSharpness * 0.2 / 0.7) +
        noiseConsistency * 0.25 +
        textureUniformity * 0.2 +
        artifactScore * 0.2
      );
      
      const indicators = [
        {
          name: 'Color Diversity',
          value: colorDistribution,
          description: 'Color histogram entropy. AI images can have limited color ranges.',
          isAiIndicator: colorDistribution < 0.5,
        },
        {
          name: 'Edge Sharpness',
          value: edgeSharpness,
          description: 'Edge definition quality. AI images may have unusual sharpness patterns.',
          isAiIndicator: edgeSharpness > 0.7 || edgeSharpness < 0.2,
        },
        {
          name: 'Noise Consistency',
          value: noiseConsistency,
          description: 'Uniformity of noise across the image. AI-generated images often have consistent noise.',
          isAiIndicator: noiseConsistency > 0.7,
        },
        {
          name: 'Texture Uniformity',
          value: textureUniformity,
          description: 'Consistency of textures. AI may produce overly uniform textures.',
          isAiIndicator: textureUniformity > 0.6,
        },
        {
          name: 'Artifact Detection',
          value: artifactScore,
          description: 'Repeating patterns and artifacts common in AI-generated images.',
          isAiIndicator: artifactScore > 0.3,
        },
      ];
      
      let confidence: 'low' | 'medium' | 'high' = 'low';
      if (img.width >= 512 && img.height >= 512) confidence = 'high';
      else if (img.width >= 256 && img.height >= 256) confidence = 'medium';
      
      resolve({
        overallScore: Math.min(Math.max(aiScore * 100, 0), 100),
        metrics: {
          noiseConsistency,
          edgeSharpness,
          colorDistribution,
          textureUniformity,
          artifactScore,
        },
        indicators,
        confidence,
        dimensions: { width: img.width, height: img.height },
      });
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    
    img.src = URL.createObjectURL(file);
  });
}
