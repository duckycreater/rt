import { Pitch, Shark, DetailedFeedback, PitchAnalysis } from '../types';
import { AIModelManager } from './aiModels';

// Advanced AI-powered analysis using pre-trained models
const aiModelManager = new AIModelManager();

// Troll detection patterns
const TROLL_PATTERNS = [
  /^(.)\1{10,}/, // Repeated characters
  /^[^a-zA-Z0-9\s]{5,}/, // Too many special characters
  /fuck|shit|damn|hell|stupid|idiot|moron|dumb/i, // Inappropriate language
  /asdf|qwer|zxcv|hjkl/i, // Keyboard mashing
  /lorem ipsum/i, // Lorem ipsum text
  /test|testing|abc|123/i, // Test content
  /^.{0,10}$/, // Too short
  /(.{1,3})\1{5,}/, // Repeated patterns
];

const BUSINESS_KEYWORDS = [
  'market', 'customer', 'revenue', 'profit', 'business', 'product', 'service',
  'strategy', 'innovation', 'technology', 'solution', 'problem', 'value',
  'competitive', 'advantage', 'growth', 'scale', 'investment', 'funding'
];

const detectTrollContent = (pitch: Pitch): boolean => {
  const textFields = [
    pitch.title,
    pitch.description,
    pitch.problemSolved,
    pitch.solution,
    pitch.uniqueFeature,
    pitch.revenueProjection,
    pitch.operationsCost,
    pitch.benefits
  ];

  // Check for troll patterns
  for (const field of textFields) {
    if (!field || typeof field !== 'string') continue;
    
    for (const pattern of TROLL_PATTERNS) {
      if (pattern.test(field)) {
        return true;
      }
    }
  }

  // Check for business relevance
  const allText = textFields.join(' ').toLowerCase();
  const businessKeywordCount = BUSINESS_KEYWORDS.filter(keyword => 
    allText.includes(keyword)
  ).length;

  // If less than 3 business keywords in entire pitch, likely troll
  if (businessKeywordCount < 3) {
    return true;
  }

  // Check for minimum effort (total character count)
  const totalLength = textFields.join('').length;
  if (totalLength < 200) {
    return true;
  }

  return false;
};

export const generateDetailedFeedback = async (pitch: Pitch, shark: Shark): Promise<DetailedFeedback> => {
  // Detect troll content first
  if (detectTrollContent(pitch)) {
    throw new Error('This pitch appears to be low-quality or inappropriate content. Please provide a serious, well-thought-out business pitch with detailed explanations, proper business terminology, and professional language.');
  }

  // Use advanced AI models for analysis
  const analysisResult = await aiModelManager.analyzePitch(pitch, shark);
  
  // Enhanced scoring with AI insights
  const problemClarityScore = await aiModelManager.scoreProblemClarity(pitch.problemSolved);
  const solutionInnovationScore = await aiModelManager.scoreSolutionInnovation(pitch.solution, pitch.uniqueFeature);
  const marketPotentialScore = await aiModelManager.scoreMarketPotential(pitch.targetAudience, pitch.category);
  const feasibilityScore = await aiModelManager.scoreFeasibility(pitch.solution, pitch.operationsCost);
  const presentationScore = await aiModelManager.scorePresentationQuality(pitch);
  const uniquenessScore = await aiModelManager.scoreUniqueness(pitch.uniqueFeature, pitch.category);
  const targetAudienceScore = await aiModelManager.scoreTargetAudience(pitch.targetAudience, pitch.problemSolved);
  const scalabilityScore = await aiModelManager.scoreScalability(pitch.solution, pitch.revenueProjection);

  // Generate AI-powered comments
  const problemComment = await aiModelManager.generateComment('problem_clarity', pitch.problemSolved, problemClarityScore);
  const solutionComment = await aiModelManager.generateComment('solution_innovation', pitch.solution, solutionInnovationScore);
  const marketComment = await aiModelManager.generateComment('market_potential', pitch.targetAudience, marketPotentialScore);
  const feasibilityComment = await aiModelManager.generateComment('feasibility', pitch.operationsCost, feasibilityScore);
  const presentationComment = await aiModelManager.generateComment('presentation', pitch.title, presentationScore);
  const uniquenessComment = await aiModelManager.generateComment('uniqueness', pitch.uniqueFeature, uniquenessScore);
  const audienceComment = await aiModelManager.generateComment('target_audience', pitch.targetAudience, targetAudienceScore);
  const scalabilityComment = await aiModelManager.generateComment('scalability', pitch.revenueProjection, scalabilityScore);

  // Generate overall impression using advanced NLP
  const overallImpression = await aiModelManager.generateOverallImpression(pitch, [
    problemClarityScore, solutionInnovationScore, marketPotentialScore, feasibilityScore,
    presentationScore, uniquenessScore, targetAudienceScore, scalabilityScore
  ]);

  // Generate specific suggestions using AI
  const specificSuggestions = await aiModelManager.generateSuggestions(pitch, shark);
  
  // Generate questions using AI
  const questionsForPitcher = await aiModelManager.generateQuestions(pitch, shark);

  return {
    problemClarity: {
      score: problemClarityScore,
      comment: problemComment
    },
    solutionInnovation: {
      score: solutionInnovationScore,
      comment: solutionComment
    },
    marketPotential: {
      score: marketPotentialScore,
      comment: marketComment
    },
    feasibility: {
      score: feasibilityScore,
      comment: feasibilityComment
    },
    presentation: {
      score: presentationScore,
      comment: presentationComment
    },
    uniqueness: {
      score: uniquenessScore,
      comment: uniquenessComment
    },
    targetAudienceFit: {
      score: targetAudienceScore,
      comment: audienceComment
    },
    scalability: {
      score: scalabilityScore,
      comment: scalabilityComment
    },
    overallImpression,
    specificSuggestions,
    questionsForPitcher
  };
};

export const generatePitchAnalysis = async (pitch: Pitch, scores: any[]): Promise<PitchAnalysis> => {
  // Use AI models for comprehensive analysis
  const analysisResult = await aiModelManager.generateComprehensiveAnalysis(pitch, scores);
  
  return {
    strengths: analysisResult.strengths,
    weaknesses: analysisResult.weaknesses,
    opportunities: analysisResult.opportunities,
    marketPotential: analysisResult.marketPotential,
    innovationScore: analysisResult.innovationScore,
    feasibilityScore: analysisResult.feasibilityScore,
    presentationScore: analysisResult.presentationScore,
    overallRecommendation: analysisResult.overallRecommendation,
    businessViability: analysisResult.businessViability,
    competitiveAdvantage: analysisResult.competitiveAdvantage,
    riskAssessment: analysisResult.riskAssessment
  };
};