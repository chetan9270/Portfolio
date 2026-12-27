// Add a project by appending an object. Empty github/demo hides that link.
// Only list features you have actually built in `highlights`.
export const projects = [
  { id: 'mental-health-predictor', name: 'Mental Health Predictor', featured: true,
    description: 'An ML-based application that predicts mental-health-related indicators from structured user inputs.',
    tech: ['Python', 'Scikit-learn', 'FastAPI', 'React'],
    github: 'https://github.com/chetan9270/Mental-Health-Predictor', demo: '', image: '',
    gradient: ['#4f7cff', '#8b5cf6'], highlights: ['Trains a Scikit-learn model on structured inputs', 'Serves predictions through a FastAPI backend', 'React interface for entering data and viewing results'] },
  { id: 'market-pulse', name: 'Market Pulse', featured: true,
    description: 'A financial market dashboard that displays market information and tracks assets such as Bitcoin, Ethereum and gold.',
    tech: ['Next.js', 'React', 'APIs', 'JavaScript'], github: '', demo: '', image: '',
    gradient: ['#8b5cf6', '#22d3ee'], highlights: ['Tracks Bitcoin, Ethereum and gold', 'Pulls market data from external APIs'] },
  { id: 'weathergpt', name: 'WeatherGPT', featured: false,
    description: 'An AI-based weather project developed in the SIH 2026 problem-solving context.',
    tech: [], github: '', demo: '', image: '', gradient: ['#22d3ee', '#4f7cff'], highlights: [] },
  { id: 'chainsetu', name: 'ChainSetu', featured: false,
    description: 'A blockchain-forensics project.',
    tech: ['FastAPI', 'PostgreSQL', 'Neo4j'], github: '', demo: '', image: '', gradient: ['#6366f1', '#a855f7'], highlights: [] },
  { id: 'smartscan-ai', name: 'SmartScan AI', featured: false,
    description: 'An AI-powered product-scanning idea focused on extracting and checking information from packaged product labels.',
    tech: ['OCR', 'Computer Vision', 'AI/ML'], github: '', demo: '', image: '', gradient: ['#3b82f6', '#06b6d4'], highlights: [] },
]
