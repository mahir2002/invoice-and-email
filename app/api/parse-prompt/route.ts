import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }
    
    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      // Fallback to regex parsing
      return NextResponse.json(parsePromptWithRegex(prompt));
    }
    
    try {
      // Use GPT to intelligently parse the search query with enhanced intelligence
      const completion = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          {
            role: "system",
            content: `You are an expert business search intelligence system. Your job is to parse search queries with extreme precision and understanding.

CRITICAL INSTRUCTIONS:
1. RESPECT EXACT NUMBERS: If user asks for 130 companies, set limit to exactly 130 (max 500)
2. UNDERSTAND INDUSTRY TERMS: Mental health = healthcare/medical, fintech = finance+technology  
3. LOCATION PRECISION: Exact location matching - "Wales" means Wales specifically, not London
4. COMPANY TYPES: Distinguish between hospitals, clinics, companies, startups, agencies, etc.

Extract these fields with precision:
- query: EXACT type/industry they want (e.g., "mental health hospitals", "fintech startups", "marketing agencies")
- location: EXACT location specified (e.g., "Wales", "Manchester", "Birmingham") - do NOT default to London unless not specified
- limit: EXACT number requested (default 50 if not specified, max 500)
- industries: Relevant industry categories based on the query
- companyType: Specific type (hospital, clinic, company, startup, agency, etc.)
- searchTerms: Additional search keywords for better matching

EXAMPLES:
"130 mental health companies in Wales" -> 
{
  "query": "mental health companies",
  "location": "Wales", 
  "limit": 130,
  "industries": ["Healthcare", "Mental Health"],
  "companyType": "companies",
  "searchTerms": ["mental health", "healthcare", "therapy", "counselling"],
  "action": "search"
}

"fintech startups London" ->
{
  "query": "fintech startups",
  "location": "London",
  "limit": 50,
  "industries": ["Finance", "Technology"],
  "companyType": "startups", 
  "searchTerms": ["fintech", "financial technology", "payments", "banking"],
  "action": "search"
}

BE EXTREMELY PRECISE with numbers and locations. Return only valid JSON.`
          },
          {
            role: "user", 
            content: prompt
          }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      });
      
      const parsed = JSON.parse(completion.choices[0].message.content || '{}');
      
      // Ensure limit is within bounds but respect user's request
      if (parsed.limit) {
        parsed.limit = Math.min(Math.max(parsed.limit, 1), 500);
      }
      
      // Set defaults if missing but preserve user intent
      parsed.query = parsed.query || 'companies';
      parsed.location = parsed.location || 'London';
      parsed.limit = parsed.limit || 50;
      parsed.action = 'search';
      parsed.searchTerms = parsed.searchTerms || [];
      parsed.companyType = parsed.companyType || 'companies';
      
      return NextResponse.json(parsed);
      
    } catch (aiError) {
      console.error('OpenAI parsing error:', aiError);
      // Fallback to enhanced regex parsing
      return NextResponse.json(parsePromptWithRegex(prompt));
    }
    
  } catch (error) {
    console.error('Parse prompt error:', error);
    return NextResponse.json(
      { error: 'Failed to parse prompt' },
      { status: 500 }
    );
  }
}

function parsePromptWithRegex(prompt: string) {
  const lowerPrompt = prompt.toLowerCase();
  
  // Extract location with better patterns
  let location = 'London'; // Default
  const locationPatterns = [
    /in\s+([A-Z][a-zA-Z\s]+?)(?:\s+that|\s+with|\s+who|\s+,|$)/i,
    /([A-Z][a-zA-Z\s]+?)(?:\s+area|\s+region)/i,
    /(wales|scotland|england|ireland|northern ireland)/i,
    /(london|manchester|birmingham|glasgow|edinburgh|cardiff|liverpool|bristol|leeds|newcastle)/i
  ];
  
  for (const pattern of locationPatterns) {
    const match = prompt.match(pattern);
    if (match) {
      location = match[1].trim();
      break;
    }
  }
  
  // Extract number/limit with exact matching
  let limit = 50; // Default
  const numberMatches = [
    /(\d+)\s*(?:companies|businesses|firms|startups|hospitals|clinics)/i,
    /find\s+(\d+)/i,
    /get\s+(\d+)/i,
    /(\d+)\s*mental\s*health/i
  ];
  
  for (const pattern of numberMatches) {
    const match = prompt.match(pattern);
    if (match) {
      limit = Math.min(parseInt(match[1]), 500);
      break;
    }
  }
  
  // Enhanced query extraction
  let query = prompt
    .replace(/in\s+[A-Z][a-zA-Z\s]+/gi, '')
    .replace(/\d+\s*(?:companies|businesses|firms|startups|hospitals|clinics)/gi, '')
    .replace(/find|search|get|show|discover/gi, '')
    .trim();
  
  // Determine company type
  let companyType = 'companies';
  if (lowerPrompt.includes('hospital')) companyType = 'hospitals';
  else if (lowerPrompt.includes('clinic')) companyType = 'clinics';
  else if (lowerPrompt.includes('startup')) companyType = 'startups';
  else if (lowerPrompt.includes('agency') || lowerPrompt.includes('agencies')) companyType = 'agencies';
  
  // Enhanced industry detection
  const industries = [];
  const industryMap = {
    'mental health': ['Healthcare', 'Mental Health'],
    'healthcare': ['Healthcare'],
    'health': ['Healthcare'],
    'tech': ['Technology'],
    'technology': ['Technology'],
    'software': ['Technology', 'Software'],
    'fintech': ['Finance', 'Technology'],
    'finance': ['Finance'],
    'marketing': ['Marketing'],
    'retail': ['Retail'],
    'manufacturing': ['Manufacturing'],
    'consulting': ['Consulting'],
    'legal': ['Legal'],
    'education': ['Education']
  };
  
  for (const [keyword, cats] of Object.entries(industryMap)) {
    if (lowerPrompt.includes(keyword)) {
      industries.push(...cats);
      break;
    }
  }
  
  // Generate search terms
  const searchTerms = [];
  if (lowerPrompt.includes('mental health')) {
    searchTerms.push('mental health', 'therapy', 'counselling', 'psychology', 'psychiatric');
  }
  if (lowerPrompt.includes('fintech')) {
    searchTerms.push('fintech', 'financial technology', 'payments', 'banking');
  }
  if (lowerPrompt.includes('marketing')) {
    searchTerms.push('marketing', 'advertising', 'digital marketing', 'SEO');
  }
  
  // If query is empty, build from detected terms
  if (!query) {
    if (industries.length > 0) {
      query = industries.join(' ').toLowerCase() + ' ' + companyType;
    } else {
      query = companyType;
    }
  }
  
  return {
    query,
    location,
    limit,
    industries: [...new Set(industries)], // Remove duplicates
    companyType,
    searchTerms,
    action: 'search'
  };
} 
