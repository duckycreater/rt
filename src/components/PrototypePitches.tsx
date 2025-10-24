import React, { useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, Star, Trophy, Users, TrendingUp, DollarSign, X, 
  Calendar, Clock, Zap, Shield, Rocket, Brain, CheckCircle,
  Loader, AlertCircle, Bookmark, Share, ExternalLink, BarChart,
  Search, Filter, Coins, Sparkles, AlertTriangle, TrendingDown,
  Globe, Code, Briefcase, Target, PieChart
} from 'lucide-react';
import { BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

// Types
interface PrototypePitch {
  id: string;
  title: string;
  description: string;
  detailedDescription?: string;
  authorName: string;
  authorAvatar?: string;
  authorBio?: string;
  category: string;
  targetAudience: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  fundingGoal: number;
  currentFunding: number;
  averageScore?: number;
  images: string[];
  tags: string[];
  createdAt: Date;
  deadline?: Date;
  teamSize?: number;
  marketSize?: string;
  innovationLevel?: number;
  businessModel?: string;
  technologyStack?: string[];
  expectedReturnRate?: number; // percentage return
  riskLevel?: 'low' | 'medium' | 'high';
  investmentPeriod?: number; // in months
  minInvestment?: number;
  maxInvestment?: number;
  risks?: { risk: string; mitigation: string; probability: 'low' | 'medium' | 'high' }[];
  milestones?: { title: string; date: Date; completed: boolean; description: string }[];
  sharkReviews?: { sharkName: string; score: number; comment: string; avatar?: string }[];
  status: 'active' | 'funded' | 'completed';
  metrics?: { teamStrength: number; marketPotential: number; technologyInnovation: number; businessModel: number; traction: number };
  competitors?: { name: string; marketShare: number; strength: string }[];
  revenueProjections?: { year: number; revenue: number }[];
}

interface User {
  id: string;
  name: string;
  totalScore: number;
  avatar?: string;
  level: number;
  investments: Investment[];
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  achievements: { id: string; name: string; icon: string }[];
}

interface Investment {
  id: string;
  pitchId: string;
  amount: number;
  date: Date;
  status: 'active' | 'completed';
  returnAmount?: number;
}

interface BackendService {
  getPitches: (filters?: any) => Promise<PrototypePitch[]>;
  getPitchDetails: (pitchId: string) => Promise<PrototypePitch>;
  investInPitch: (pitchId: string, amount: number, userId: string) => Promise<{ success: boolean; message: string }>;
  getUserPortfolio: (userId: string) => Promise<User>;
}

// Real Data based on actual Shark Tank pitches
const REAL_PITCHES: PrototypePitch[] = [
  {
    id: '1',
    title: 'Bombas - Comfort Socks with Purpose',
    description: 'Comfort-focused sock brand with a philanthropic mission — for every pair sold, one is donated to help the homeless.',
    detailedDescription: 'Bombas offers high-quality, comfortable socks and apparel with a buy-one-give-one model. Inspired by the need for socks in homeless shelters, it has expanded to T-shirts, underwear, and more.',
    authorName: 'David Heath & Randy Goldberg',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    authorBio: 'Entrepreneurs passionate about social impact and comfort apparel, with backgrounds in business and design.',
    category: 'Apparel',
    targetAudience: 'Consumers seeking comfortable, purpose-driven clothing',
    difficulty: 'beginner',
    fundingGoal: 200000,
    currentFunding: 200000,
    averageScore: 98,
    images: ['https://images.unsplash.com/photo-1586350976240-bc3de49c526a?w=800&h=400&fit=crop'],
    tags: ['Apparel', 'Social Good', 'Philanthropy', 'Comfort'],
    createdAt: new Date('2014-09-26'),
    deadline: new Date('2025-12-31'),
    teamSize: 100,
    marketSize: '$10B',
    innovationLevel: 90,
    businessModel: 'Direct-to-Consumer with Give-Back Model',
    technologyStack: ['Shopify', 'React', 'Node.js'],
    expectedReturnRate: 300,
    riskLevel: 'low',
    investmentPeriod: 24,
    minInvestment: 500,
    maxInvestment: 50000,
    risks: [
      { risk: 'Market saturation', mitigation: 'Unique donation model and quality focus', probability: 'low' },
      { risk: 'Supply chain issues', mitigation: 'Diversified suppliers', probability: 'medium' }
    ],
    milestones: [
      { title: 'Shark Tank Appearance', date: new Date('2014-09-26'), completed: true, description: 'Secured deal with Daymond John' },
      { title: '$1B Lifetime Sales', date: new Date('2024-01-01'), completed: true, description: 'Reached over $1B in sales' },
      { title: '150M Items Donated', date: new Date('2025-06-01'), completed: false, description: 'Goal for donations' }
    ],
    sharkReviews: [
      { sharkName: 'Daymond John', score: 95, comment: 'Amazing mission and product', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face' }
    ],
    status: 'funded',
    metrics: { teamStrength: 95, marketPotential: 98, technologyInnovation: 85, businessModel: 95, traction: 99 },
    competitors: [
      { name: 'Happy Socks', marketShare: 15, strength: 'Fun designs' },
      { name: 'Stance', marketShare: 20, strength: 'Athletic focus' }
    ],
    revenueProjections: [
      { year: 2026, revenue: 300000000 },
      { year: 2027, revenue: 400000000 },
      { year: 2028, revenue: 500000000 }
    ]
  },
  {
    id: '2',
    title: 'Scrub Daddy - Versatile Cleaning Sponge',
    description: 'Smiley face-shaped sponge that changes texture with water temperature for effective cleaning.',
    detailedDescription: 'Scrub Daddy is a dual-texture sponge: firm in cold water for tough scrubbing, soft in hot water for gentle cleaning. Safe for various surfaces and dishwasher-friendly.',
    authorName: 'Aaron Krause',
    authorAvatar: 'https://images.unsplash.com/photo-1556155099-870a791e9869?w=150&h=150&fit=crop&crop=face',
    authorBio: 'Inventor and entrepreneur with a background in product development and manufacturing.',
    category: 'Household',
    targetAudience: 'Homeowners, cleaners, kitchen enthusiasts',
    difficulty: 'intermediate',
    fundingGoal: 100000,
    currentFunding: 209000000, // post-success sales as "funding" analog
    averageScore: 96,
    images: ['https://images.unsplash.com/photo-1586356350976240-bc3de49c526a?w=800&h=400&fit=crop'],
    tags: ['Cleaning', 'Household', 'Innovation', 'Kitchen'],
    createdAt: new Date('2012-10-26'),
    deadline: new Date('2025-12-31'),
    teamSize: 50,
    marketSize: '$5B',
    innovationLevel: 95,
    businessModel: 'Retail Distribution + Product Line Expansion',
    technologyStack: ['Manufacturing Tech', 'E-commerce'],
    expectedReturnRate: 250,
    riskLevel: 'low',
    investmentPeriod: 18,
    minInvestment: 100,
    maxInvestment: 25000,
    risks: [
      { risk: 'Copycat products', mitigation: 'Patented design', probability: 'medium' },
      { risk: 'Retail competition', mitigation: 'Strong brand presence', probability: 'low' }
    ],
    milestones: [
      { title: 'Shark Tank Deal', date: new Date('2012-10-26'), completed: true, description: 'Deal with Lori Greiner' },
      { title: '$200M Sales', date: new Date('2023-01-01'), completed: true, description: 'Reached $209M in sales' }
    ],
    sharkReviews: [
      { sharkName: 'Lori Greiner', score: 98, comment: 'Game-changing cleaning product', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face' }
    ],
    status: 'funded',
    metrics: { teamStrength: 90, marketPotential: 95, technologyInnovation: 95, businessModel: 90, traction: 98 },
    competitors: [
      { name: 'Scotch-Brite', marketShare: 40, strength: 'Established brand' },
      { name: 'O-Cedar', marketShare: 25, strength: 'Variety of tools' }
    ],
    revenueProjections: [
      { year: 2026, revenue: 250000000 },
      { year: 2027, revenue: 300000000 },
      { year: 2028, revenue: 350000000 }
    ]
  },
  {
    id: '3',
    title: 'Squatty Potty - Bathroom Stool',
    description: 'Stool designed to improve posture and ease during bathroom use.',
    detailedDescription: 'Squatty Potty elevates feet to mimic natural squatting position, promoting better elimination. Made from durable plastic, fits most toilets.',
    authorName: 'Bobby Edwards',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00bcc994a43e?w=150&h=150&fit=crop&crop=face',
    authorBio: 'Inventor focused on health and wellness products.',
    category: 'Health',
    targetAudience: 'People seeking better digestive health',
    difficulty: 'beginner',
    fundingGoal: 350000,
    currentFunding: 175000000,
    averageScore: 92,
    images: ['https://images.unsplash.com/photo-1595436099010-7d7aadaca083?w=800&h=400&fit=crop'],
    tags: ['Health', 'Wellness', 'Bathroom', 'Innovation'],
    createdAt: new Date('2014-11-14'),
    deadline: new Date('2025-11-30'),
    teamSize: 20,
    marketSize: '$2B',
    innovationLevel: 85,
    businessModel: 'Direct Sales + Retail',
    technologyStack: [],
    expectedReturnRate: 200,
    riskLevel: 'medium',
    investmentPeriod: 12,
    minInvestment: 250,
    maxInvestment: 20000,
    risks: [
      { risk: 'Market acceptance', mitigation: 'Viral marketing', probability: 'medium' },
      { risk: 'Product imitation', mitigation: 'Branding', probability: 'low' }
    ],
    milestones: [
      { title: 'Shark Tank Appearance', date: new Date('2014-11-14'), completed: true, description: 'Deal with Lori Greiner' },
      { title: '$175M Sales', date: new Date('2023-01-01'), completed: true, description: 'Lifetime sales milestone' }
    ],
    sharkReviews: [
      { sharkName: 'Lori Greiner', score: 90, comment: 'Unique health solution', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face' }
    ],
    status: 'funded',
    metrics: { teamStrength: 85, marketPotential: 90, technologyInnovation: 80, businessModel: 85, traction: 95 },
    competitors: [
      { name: 'Squatty Potty Clones', marketShare: 30, strength: 'Lower price' }
    ],
    revenueProjections: [
      { year: 2026, revenue: 20000000 },
      { year: 2027, revenue: 25000000 },
      { year: 2028, revenue: 30000000 }
    ]
  },
  {
    id: '4',
    title: 'Simply Fit Board - Core Workout Board',
    description: 'Exercise board for core strengthening through balancing and twisting.',
    detailedDescription: 'Simply Fit Board is a curved plastic board that engages core muscles via twisting motions. Low-impact, suitable for home workouts.',
    authorName: 'Gloria Hoffman & Linda Clark',
    authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    authorBio: 'Mother-daughter team with experience in fitness product development.',
    category: 'Fitness',
    targetAudience: 'Fitness enthusiasts, home workout users',
    difficulty: 'intermediate',
    fundingGoal: 125000,
    currentFunding: 160000000,
    averageScore: 90,
    images: ['https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&h=400&fit=crop'],
    tags: ['Fitness', 'Exercise', 'Core Training', 'Home Workout'],
    createdAt: new Date('2015-11-06'),
    deadline: new Date('2025-12-15'),
    teamSize: 15,
    marketSize: '$50B',
    innovationLevel: 80,
    businessModel: 'Retail + Infomercials',
    technologyStack: [],
    expectedReturnRate: 180,
    riskLevel: 'medium',
    investmentPeriod: 15,
    minInvestment: 300,
    maxInvestment: 30000,
    risks: [
      { risk: 'Fitness trend changes', mitigation: 'Product versatility', probability: 'medium' },
      { risk: 'Distribution challenges', mitigation: 'Strong retail partnerships', probability: 'low' }
    ],
    milestones: [
      { title: 'Shark Tank Deal', date: new Date('2015-11-06'), completed: true, description: 'Partnered with Lori Greiner' },
      { title: '$160M Sales', date: new Date('2021-01-01'), completed: true, description: 'Lifetime retail sales' }
    ],
    sharkReviews: [
      { sharkName: 'Lori Greiner', score: 92, comment: 'Fun and effective fitness tool', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face' }
    ],
    status: 'funded',
    metrics: { teamStrength: 80, marketPotential: 85, technologyInnovation: 75, businessModel: 85, traction: 90 },
    competitors: [
      { name: 'Bosco Ball', marketShare: 10, strength: 'Balance training' },
      { name: 'Twist Boards', marketShare: 15, strength: 'Budget options' }
    ],
    revenueProjections: [
      { year: 2026, revenue: 20000000 },
      { year: 2027, revenue: 25000000 },
      { year: 2028, revenue: 30000000 }
    ]
  },
  {
    id: '5',
    title: 'The Comfy - Wearable Blanket',
    description: 'Oversized hoodie-blanket hybrid for ultimate comfort.',
    detailedDescription: 'The Comfy is a plush, fleece-lined wearable blanket with a hood, pockets, and oversized design for lounging.',
    authorName: 'Brian & Michael Speciale',
    authorAvatar: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=150&h=150&fit=crop&crop=face',
    authorBio: 'Brothers who turned a simple idea into a comfort empire.',
    category: 'Apparel',
    targetAudience: 'Home loungers, gift buyers',
    difficulty: 'beginner',
    fundingGoal: 50000,
    currentFunding: 250000000,
    averageScore: 94,
    images: ['https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=800&h=400&fit=crop'],
    tags: ['Comfort', 'Apparel', 'Home', 'Loungewear'],
    createdAt: new Date('2017-12-10'),
    deadline: new Date('2025-12-20'),
    teamSize: 30,
    marketSize: '$20B',
    innovationLevel: 75,
    businessModel: 'Seasonal Sales + Global Distribution',
    technologyStack: ['E-commerce Platforms'],
    expectedReturnRate: 220,
    riskLevel: 'low',
    investmentPeriod: 12,
    minInvestment: 200,
    maxInvestment: 20000,
    risks: [
      { risk: 'Seasonal demand', mitigation: 'Year-round products', probability: 'medium' },
      { risk: 'Copycats', mitigation: 'Brand loyalty', probability: 'high' }
    ],
    milestones: [
      { title: 'Shark Tank Appearance', date: new Date('2017-12-10'), completed: true, description: 'Deal with Barbara Corcoran' },
      { title: '$250M Sales', date: new Date('2023-01-01'), completed: true, description: 'Lifetime sales' }
    ],
    sharkReviews: [
      { sharkName: 'Barbara Corcoran', score: 94, comment: 'Cozy and marketable', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face' }
    ],
    status: 'funded',
    metrics: { teamStrength: 85, marketPotential: 90, technologyInnovation: 70, businessModel: 90, traction: 95 },
    competitors: [
      { name: 'Snuggie', marketShare: 30, strength: 'Pioneer in category' }
    ],
    revenueProjections: [
      { year: 2026, revenue: 80000000 },
      { year: 2027, revenue: 90000000 },
      { year: 2028, revenue: 100000000 }
    ]
  },
  {
    id: '6',
    title: 'Tipsy Elves - Holiday Apparel',
    description: 'Fun, ugly Christmas sweaters and holiday-themed clothing.',
    detailedDescription: 'Tipsy Elves offers bold, humorous holiday apparel including sweaters, suits, and accessories for parties and events.',
    authorName: 'Nick Morton & Evan Mendelsohn',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00bcc994a43e?w=150&h=150&fit=crop&crop=face',
    authorBio: 'Lawyers turned entrepreneurs specializing in novelty apparel.',
    category: 'Apparel',
    targetAudience: 'Holiday celebrators, party-goers',
    difficulty: 'beginner',
    fundingGoal: 100000,
    currentFunding: 125000000,
    averageScore: 88,
    images: ['https://images.unsplash.com/photo-1543589077-09d5ba69e09b?w=800&h=400&fit=crop'],
    tags: ['Holiday', 'Apparel', 'Novelty', 'Fun'],
    createdAt: new Date('2013-12-13'),
    deadline: new Date('2025-12-25'),
    teamSize: 25,
    marketSize: '$3B',
    innovationLevel: 70,
    businessModel: 'Seasonal E-commerce + Pop-up Stores',
    technologyStack: ['Shopify'],
    expectedReturnRate: 180,
    riskLevel: 'medium',
    investmentPeriod: 12,
    minInvestment: 100,
    maxInvestment: 15000,
    risks: [
      { risk: 'Seasonal sales dependency', mitigation: 'Expand to year-round products', probability: 'high' },
      { risk: 'Trend changes', mitigation: 'Annual design refreshes', probability: 'medium' }
    ],
    milestones: [
      { title: 'Shark Tank Deal', date: new Date('2013-12-13'), completed: true, description: 'Partnered with Robert Herjavec' },
      { title: '$125M Sales', date: new Date('2023-01-01'), completed: true, description: 'Lifetime sales milestone' }
    ],
    sharkReviews: [
      { sharkName: 'Robert Herjavec', score: 88, comment: 'Fun and profitable', avatar: 'https://images.unsplash.com/photo-1556155099-870a791e9869?w=100&h=100&fit=crop&crop=face' }
    ],
    status: 'funded',
    metrics: { teamStrength: 80, marketPotential: 85, technologyInnovation: 65, businessModel: 85, traction: 90 },
    competitors: [
      { name: 'Ugly Christmas Sweater', marketShare: 25, strength: 'Variety' }
    ],
    revenueProjections: [
      { year: 2026, revenue: 15000000 },
      { year: 2027, revenue: 20000000 },
      { year: 2028, revenue: 25000000 }
    ]
  }
];

// Mock Backend Service with real data
const mockBackendService: BackendService = {
  getPitches: async (filters) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    let pitches = REAL_PITCHES;
    if (filters?.difficulty) {
      pitches = pitches.filter(p => p.difficulty === filters.difficulty);
    }
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      pitches = pitches.filter(p => 
        p.title.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    return pitches;
  },

  getPitchDetails: async (pitchId) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const pitch = REAL_PITCHES.find(p => p.id === pitchId);
    if (!pitch) throw new Error('Pitch not found');
    return pitch;
  },

  investInPitch: async (pitchId, amount, userId) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { success: true, message: 'Investment successful!' };
  },

  getUserPortfolio: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return REAL_USER;
  }
};

// Optimized Core Components with Memo
const DifficultyBadge = React.memo(({ difficulty }: { difficulty: string }) => {
  const config = {
    beginner: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: '🌱' },
    intermediate: { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: '⚡' },
    advanced: { color: 'bg-rose-100 text-rose-700 border-rose-200', icon: '🚀' }
  }[difficulty] || { color: 'bg-gray-100 text-gray-700 border-gray-200', icon: '❓' };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${config.color} flex items-center gap-1 shadow-sm`}>
      <span>{config.icon}</span>
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
    </span>
  );
});

const ScoreBadge = React.memo(({ score }: { score: number }) => {
  const config = score >= 90 ? { color: 'text-emerald-600 bg-emerald-100 border-emerald-200', label: 'Elite' } :
                 score >= 80 ? { color: 'text-indigo-600 bg-indigo-100 border-indigo-200', label: 'Great' } :
                 { color: 'text-amber-600 bg-amber-100 border-amber-200', label: 'Good' };

  return (
    <div className={`flex items-center space-x-1 rounded-full px-3 py-1 border ${config.color} shadow-sm`}>
      <Star className="h-4 w-4 text-yellow-400" fill="currentColor" />
      <span className="text-sm font-medium">{score}</span>
    </div>
  );
});

const ProgressBar = React.memo(({ value, color, label }: { value: number; color: string; label: string }) => (
  <div className="space-y-2">
    <div className="flex justify-between text-sm">
      <span className="text-gray-600 font-medium">{label}</span>
      <span className="font-semibold text-gray-800">{value}%</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className={`h-2.5 rounded-full transition-all duration-500 ease-out ${color}`}
      />
    </div>
  </div>
));

const TagCloud = React.memo(({ tags = [] }: { tags?: string[] }) => (
  <div className="flex flex-wrap gap-2">
    {tags.map(tag => (
      <span key={tag} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium shadow-sm">
        {tag}
      </span>
    ))}
  </div>
));

const PitchCard = React.memo(({ pitch, onView, onInvest, userPoints }: {
  pitch: PrototypePitch;
  onView: () => void;
  onInvest: () => void;
  userPoints: number;
}) => {
  const fundingProgress = Math.min((pitch.currentFunding / pitch.fundingGoal) * 100, 100);
  const successPercentage = Math.min(((pitch.averageScore ?? 50) / 100) * 70 + (fundingProgress > 80 ? 15 : 0), 85);
  const daysLeft = pitch.deadline ? Math.max(0, Math.ceil((pitch.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : null;
  const isFullyFunded = fundingProgress >= 100;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.02, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl shadow-md overflow-hidden flex flex-col border border-gray-100 hover:border-indigo-200"
    >
      <div className="relative h-48 overflow-hidden">
        <img src={pitch.images[0] ?? ''} alt={pitch.title} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute top-4 left-4 flex gap-2">
          <DifficultyBadge difficulty={pitch.difficulty} />
          <ScoreBadge score={pitch.averageScore ?? 50} />
        </div>
        {daysLeft !== null && daysLeft > 0 && (
          <div className="absolute top-4 right-4 bg-rose-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-sm">
            <Clock className="h-3 w-3" />
            {daysLeft}d left
          </div>
        )}
        {daysLeft === 0 && (
          <div className="absolute top-4 right-4 bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-sm">
            <AlertTriangle className="h-3 w-3" />
            Deadline Today
          </div>
        )}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="text-xl font-bold text-white line-clamp-2">{pitch.title}</h3>
          <p className="text-sm text-gray-200">by {pitch.authorName}</p>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-1 space-y-4">
        <div className="flex justify-between items-center">
          <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium shadow-sm">{pitch.category}</span>
          <span className="text-sm text-gray-500 flex items-center gap-1">
            <Users className="h-4 w-4" />
            {pitch.teamSize ?? 0} team
          </span>
        </div>

        <p className="text-gray-600 line-clamp-3 flex-1">{pitch.description}</p>

        <ProgressBar value={successPercentage} color="bg-gradient-to-r from-emerald-400 to-emerald-600" label="Success Probability" />
        <ProgressBar value={fundingProgress} color="bg-gradient-to-r from-indigo-400 to-purple-600" label="Funding Progress" />

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-3 shadow-inner border border-emerald-200">
            <div className="text-emerald-700 mb-1 flex items-center gap-1 text-xs"><TrendingUp className="h-3 w-3" /> Return Rate</div>
            <div className="font-bold text-emerald-700 text-xl">+{pitch.expectedReturnRate ?? 100}%</div>
            <div className="text-xs text-emerald-600 mt-1">{pitch.investmentPeriod ?? 12} months</div>
          </div>
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-3 shadow-inner border border-gray-200">
            <div className="text-gray-600 mb-1 flex items-center gap-1 text-xs"><AlertTriangle className="h-3 w-3" /> Risk Level</div>
            <div className={`font-bold text-xl ${
              (pitch.riskLevel ?? 'medium') === 'high' ? 'text-rose-600' :
              (pitch.riskLevel ?? 'medium') === 'medium' ? 'text-amber-600' : 'text-emerald-600'
            }`}>
              {((pitch.riskLevel ?? 'medium').charAt(0).toUpperCase() + (pitch.riskLevel ?? 'medium').slice(1))}
            </div>
            <div className="text-xs text-gray-500 mt-1">Min: {(pitch.minInvestment ?? 100).toLocaleString()}</div>
          </div>
        </div>

        <TagCloud tags={pitch.tags ?? []} />

        <div className="flex gap-3 pt-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onView}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-200 shadow-sm"
          >
            <Eye className="h-5 w-5" />
            Details
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onInvest}
            disabled={isFullyFunded || userPoints < (pitch.minInvestment ?? 100)}
            className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 shadow-sm ${
              isFullyFunded || userPoints < (pitch.minInvestment ?? 100)
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:shadow-md'
            }`}
          >
            <DollarSign className="h-5 w-5" />
            {isFullyFunded ? 'Fully Funded' : 'Invest Now'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
});

const PitchDetailModal: React.FC<{
  pitch: PrototypePitch;
  isOpen: boolean;
  onClose: () => void;
  onInvest: (pitch: PrototypePitch) => void;
  user: User | null;
}> = ({ pitch, isOpen, onClose, onInvest, user }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'investment' | 'team' | 'metrics' | 'risks' | 'milestones' | 'reviews' | 'competitors' | 'projections'>('overview');

  const tabs = ['overview', 'investment', 'team', 'metrics', 'risks', 'milestones', 'reviews', 'competitors', 'projections'];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const renderTabContent = useCallback(() => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Target className="h-5 w-5 text-indigo-600" /> Detailed Description</h3>
              <p className="text-gray-700 leading-relaxed">{pitch.detailedDescription || pitch.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                <h4 className="font-semibold mb-2 flex items-center gap-2"><Globe className="h-4 w-4" /> Market Size</h4>
                <p className="text-2xl font-bold text-indigo-600">{pitch.marketSize || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                <h4 className="font-semibold mb-2 flex items-center gap-2"><Users className="h-4 w-4" /> Team Size</h4>
                <p className="text-2xl font-bold text-indigo-600">{pitch.teamSize ?? 0} members</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                <h4 className="font-semibold mb-2 flex items-center gap-2"><Code className="h-4 w-4" /> Tech Stack</h4>
                <div className="flex flex-wrap gap-2">
                  {(pitch.technologyStack ?? []).map(tech => (
                    <span key={tech} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">{tech}</span>
                  ))}
                  {(!pitch.technologyStack || pitch.technologyStack.length === 0) && <span className="text-gray-500">No tech stack specified</span>}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                <h4 className="font-semibold mb-2 flex items-center gap-2"><Briefcase className="h-4 w-4" /> Business Model</h4>
                <p className="text-indigo-600 font-medium">{pitch.businessModel || 'N/A'}</p>
              </div>
            </div>
          </div>
        );

      case 'investment':
        const returnRate = (pitch.expectedReturnRate ?? 100) / 100;
        const sampleInvestment = pitch.minInvestment ?? 1000;
        const sampleReturn = Math.round(sampleInvestment * returnRate);
        const sampleTotal = sampleInvestment + sampleReturn;
        const period = pitch.investmentPeriod ?? 12;

        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-200">
              <h3 className="text-xl font-bold text-indigo-900 mb-4">Investment Opportunity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Expected Return</div>
                  <div className="text-3xl font-bold text-emerald-600">+{pitch.expectedReturnRate ?? 100}%</div>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Investment Period</div>
                  <div className="text-3xl font-bold text-indigo-600">{period} mo</div>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Min Investment</div>
                  <div className="text-2xl font-bold text-gray-800">{(pitch.minInvestment ?? 100).toLocaleString()}</div>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Max Investment</div>
                  <div className="text-2xl font-bold text-gray-800">{(pitch.maxInvestment ?? 50000).toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl">
              <h4 className="font-semibold text-lg mb-4">Investment Example</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                  <span className="text-gray-600">Initial Investment:</span>
                  <span className="font-bold text-lg">{sampleInvestment.toLocaleString()} pts</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <span className="text-emerald-700">Expected Profit:</span>
                  <span className="font-bold text-lg text-emerald-600">+{sampleReturn.toLocaleString()} pts</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                  <span className="text-indigo-700">Total Return:</span>
                  <span className="font-bold text-xl text-indigo-600">{sampleTotal.toLocaleString()} pts</span>
                </div>
                <div className="text-sm text-gray-500 text-center mt-2">
                  After {period} months investment period
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-lg border-2 ${
              (pitch.riskLevel ?? 'medium') === 'high' ? 'bg-rose-50 border-rose-200' :
              (pitch.riskLevel ?? 'medium') === 'medium' ? 'bg-amber-50 border-amber-200' :
              'bg-emerald-50 border-emerald-200'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className={`h-5 w-5 ${
                  (pitch.riskLevel ?? 'medium') === 'high' ? 'text-rose-600' :
                  (pitch.riskLevel ?? 'medium') === 'medium' ? 'text-amber-600' :
                  'text-emerald-600'
                }`} />
                <span className="font-semibold">Risk Level: {((pitch.riskLevel ?? 'medium').charAt(0).toUpperCase() + (pitch.riskLevel ?? 'medium').slice(1))}</span>
              </div>
              <p className="text-sm text-gray-700">
                {(pitch.riskLevel ?? 'medium') === 'high' && 'High-risk investment with potential for significant returns. Suitable for experienced investors with high risk tolerance.'}
                {(pitch.riskLevel ?? 'medium') === 'medium' && 'Moderate risk investment with balanced return potential. Suitable for most investors seeking growth.'}
                {(pitch.riskLevel ?? 'medium') === 'low' && 'Conservative investment with steady returns. Suitable for risk-averse investors.'}
              </p>
            </div>
          </div>
        );

      case 'team':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg shadow-sm">
              <img src={pitch.authorAvatar ?? ''} alt={pitch.authorName} className="w-20 h-20 rounded-full border-2 border-indigo-200" />
              <div>
                <h3 className="text-xl font-semibold">{pitch.authorName}</h3>
                <p className="text-gray-600">{pitch.authorBio ?? 'No bio available'}</p>
              </div>
            </div>
          </div>
        );

      case 'metrics':
        const metricsData = Object.entries(pitch.metrics ?? {}).map(([name, value]) => ({ name: name.replace(/([A-Z])/g, ' $1').trim(), value }));
        return pitch.metrics ? (
          <div className="space-y-6">
            {Object.entries(pitch.metrics).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between mb-1">
                  <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-semibold">{value}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  />
                </div>
              </div>
            ))}
            <div className="mt-8">
              <h4 className="font-semibold mb-4 flex items-center gap-2"><PieChart className="h-5 w-5 text-indigo-600" /> Overall Breakdown</h4>
              <ResponsiveContainer width="100%" height={192}>
                <RePieChart>
                  <Pie
                    data={metricsData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {metricsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : <div className="text-center py-8 text-gray-500">No metrics available</div>;

      case 'risks':
        return pitch.risks?.length ? (
          <div className="space-y-4">
            {pitch.risks.map((risk, index) => (
              <motion.div 
                key={index} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-rose-50 p-4 rounded-lg shadow-sm border border-rose-100"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-rose-800 flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> {risk.risk}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    risk.probability === 'high' ? 'bg-rose-200 text-rose-800' :
                    risk.probability === 'medium' ? 'bg-amber-200 text-amber-800' :
                    'bg-emerald-200 text-emerald-800'
                  }`}>
                    {risk.probability.toUpperCase()}
                  </span>
                </div>
                <p className="text-rose-700">{risk.mitigation}</p>
              </motion.div>
            ))}
          </div>
        ) : <div className="text-center py-8 text-gray-500">No risk assessment available</div>;

      case 'milestones':
        return pitch.milestones?.length ? (
          <div className="space-y-4">
            {pitch.milestones.map((milestone, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-lg shadow-sm ${milestone.completed ? 'bg-emerald-50 border-emerald-100' : 'bg-gray-50 border-gray-100'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    {milestone.completed ? <CheckCircle className="h-4 w-4 text-emerald-600" /> : <Clock className="h-4 w-4 text-gray-600" />}
                    {milestone.title}
                  </h4>
                  <span className="text-sm text-gray-500">{milestone.date.toLocaleDateString()}</span>
                </div>
                <p className="text-gray-700">{milestone.description}</p>
              </motion.div>
            ))}
          </div>
        ) : <div className="text-center py-8 text-gray-500">No milestones available</div>;

      case 'reviews':
        return pitch.sharkReviews?.length ? (
          <div className="space-y-4">
            {pitch.sharkReviews.map((review, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 p-4 rounded-lg shadow-sm flex gap-4"
              >
                <img src={review.avatar ?? ''} alt={review.sharkName} className="w-12 h-12 rounded-full" />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h4 className="font-semibold">{review.sharkName}</h4>
                    <ScoreBadge score={review.score} />
                  </div>
                  <p className="text-gray-700 mt-2">{review.comment}</p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : <div className="text-center py-8 text-gray-500">No reviews available</div>;

      case 'competitors':
        return pitch.competitors?.length ? (
          <div className="space-y-4">
            {pitch.competitors.map((comp, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-indigo-50 p-4 rounded-lg shadow-sm"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-indigo-800">{comp.name}</h4>
                  <span className="px-2 py-1 bg-indigo-200 text-indigo-800 rounded text-xs font-medium">
                    {comp.marketShare}% Market
                  </span>
                </div>
                <p className="text-indigo-700">Strength: {comp.strength}</p>
              </motion.div>
            ))}
          </div>
        ) : <div className="text-center py-8 text-gray-500">No competitor data available</div>;

      case 'projections':
        const projData = pitch.revenueProjections?.map(p => ({ year: p.year.toString(), revenue: p.revenue / 1000000 })) ?? [];
        return pitch.revenueProjections?.length ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pitch.revenueProjections.map((proj, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-emerald-50 p-4 rounded-lg shadow-sm text-center"
                >
                  <h4 className="font-semibold text-emerald-800 mb-2">{proj.year}</h4>
                  <p className="text-2xl font-bold text-emerald-600">${(proj.revenue / 1000000).toLocaleString()}M</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-8">
              <h4 className="font-semibold mb-4 flex items-center gap-2"><BarChart className="h-5 w-5 text-indigo-600" /> Revenue Forecast (in Millions)</h4>
              <ResponsiveContainer width="100%" height={192}>
                <LineChart data={projData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#8884d8" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : <div className="text-center py-8 text-gray-500">No projections available</div>;

      default:
        return null;
    }
  }, [activeTab, pitch, COLORS]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 50 }}
        className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col md:flex-row h-[80vh]">
          <div className="w-full md:w-96 bg-gradient-to-b from-gray-50 to-gray-100 p-6 overflow-y-auto">
            <img src={pitch.images[0] ?? ''} alt={pitch.title} className="w-full h-48 object-cover rounded-2xl shadow-md mb-6" />
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Tags</h3>
                <TagCloud tags={pitch.tags ?? []} />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Quick Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span>{pitch.createdAt.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Target Audience:</span>
                    <span>{pitch.targetAudience}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Innovation Level:</span>
                    <span>{pitch.innovationLevel ?? 0}%</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Funding</h3>
                <ProgressBar value={(pitch.currentFunding / pitch.fundingGoal) * 100} color="bg-gradient-to-r from-indigo-500 to-purple-500" label="Progress" />
                <div className="flex justify-between mt-2 text-sm font-medium">
                  <span>${pitch.currentFunding.toLocaleString()}</span>
                  <span>${pitch.fundingGoal.toLocaleString()} Goal</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">{pitch.title}</h2>
                <p className="text-gray-600 mt-1">by {pitch.authorName} • {pitch.category}</p>
              </div>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="border-b border-gray-200 px-6">
              <nav className="-mb-px flex space-x-6 overflow-x-auto">
                {tabs.map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-4 px-2 border-b-2 font-medium text-sm capitalize whitespace-nowrap ${
                      activeTab === tab
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {renderTabContent()}
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3 bg-gray-50">
              <button className="flex-1 bg-white text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-100 border border-gray-200 flex items-center justify-center gap-2 shadow-sm">
                <Bookmark className="h-4 w-4" />
                Save
              </button>
              <button className="flex-1 bg-white text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-100 border border-gray-200 flex items-center justify-center gap-2 shadow-sm">
                <Share className="h-4 w-4" />
                Share
              </button>
              <button 
                onClick={() => onInvest(pitch)}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-lg font-medium hover:shadow-md flex items-center justify-center gap-2"
              >
                <DollarSign className="h-4 w-4" />
                Invest Now
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const InvestModal: React.FC<{
  pitch: PrototypePitch;
  amount: number;
  onAmountChange: (amount: number) => void;
  onSubmit: () => void;
  onClose: () => void;
  userPoints: number;
}> = ({ pitch, amount, onAmountChange, onSubmit, onClose, userPoints }) => {
  const minAmount = pitch.minInvestment ?? 100;
  const maxPitchAmount = pitch.maxInvestment ?? (pitch.fundingGoal - pitch.currentFunding);
  const maxAmount = Math.min(userPoints, maxPitchAmount);

  // Calculate returns based on pitch's expected return rate
  const returnRate = (pitch.expectedReturnRate ?? 100) / 100;
  const expectedReturn = Math.round(amount * returnRate);
  const totalReturn = amount + expectedReturn;

  // Calculate risk-adjusted potential loss
  const riskMultipliers = { low: 0.1, medium: 0.25, high: 0.4 };
  const riskMultiplier = riskMultipliers[pitch.riskLevel ?? 'medium'];
  const potentialLoss = Math.round(amount * riskMultiplier);
  const worstCase = amount - potentialLoss;

  // Investment period
  const period = pitch.investmentPeriod ?? 12;
  const monthlyReturn = expectedReturn / period;
  const annualizedReturn = ((totalReturn / amount) ** (12 / period) - 1) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 50 }}
        className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800">Invest in {pitch.title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Investment Amount (Points)</label>
            <input
              type="range"
              min={minAmount}
              max={maxAmount}
              step={minAmount}
              value={amount}
              onChange={(e) => onAmountChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-sm text-gray-600 mt-2">
              <span>{minAmount.toLocaleString()}</span>
              <span className="text-lg font-bold text-indigo-600">{amount.toLocaleString()}</span>
              <span>{maxAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 shadow-sm">
              <div className="text-xs text-emerald-600 font-medium mb-1">Best Case</div>
              <div className="text-2xl font-bold text-emerald-700">{totalReturn.toLocaleString()}</div>
              <div className="text-xs text-emerald-600 mt-1">+{expectedReturn.toLocaleString()} profit</div>
            </div>
            <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-xl p-4 shadow-sm">
              <div className="text-xs text-rose-600 font-medium mb-1">Worst Case</div>
              <div className="text-2xl font-bold text-rose-700">{worstCase.toLocaleString()}</div>
              <div className="text-xs text-rose-600 mt-1">-{potentialLoss.toLocaleString()} loss</div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 space-y-3 text-sm shadow-inner">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Return Rate:</span>
              <span className="font-bold text-emerald-600 text-lg">{pitch.expectedReturnRate ?? 100}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Investment Period:</span>
              <span className="font-medium">{period} months</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Monthly Return:</span>
              <span className="font-medium text-emerald-600">~{monthlyReturn.toLocaleString()} pts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Annualized ROI:</span>
              <span className="font-bold text-indigo-600">{annualizedReturn.toFixed(1)}%</span>
            </div>
            <div className="border-t border-gray-200 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Risk Level:</span>
                <span className={`px-3 py-1 rounded-full font-medium ${
                  (pitch.riskLevel ?? 'medium') === 'high' ? 'bg-rose-100 text-rose-700' :
                  (pitch.riskLevel ?? 'medium') === 'medium' ? 'bg-amber-100 text-amber-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {(pitch.riskLevel ?? 'medium').toUpperCase()}
                </span>
              </div>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onSubmit}
            disabled={amount > maxAmount || amount < minAmount}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-4 rounded-xl font-bold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Sparkles className="h-5 w-5" />
            Confirm Investment
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const UserStats = React.memo(({ user }: { user: User | null }) => {
  if (!user) return <div className="text-center py-8">Loading user stats...</div>;

  const stats = [
    { icon: Coins, value: (user.totalScore ?? 0).toLocaleString(), label: 'Points', color: 'from-indigo-500 to-blue-500' },
    { icon: TrendingUp, value: (user.investments ?? []).filter(i => i.status === 'active').length, label: 'Active Investments', color: 'from-emerald-500 to-green-500' },
    { icon: Trophy, value: (user.investments ?? []).filter(i => i.status === 'completed').length, label: 'Completed Deals', color: 'from-purple-500 to-violet-500' },
    { icon: Star, value: user.level ?? 0, label: 'Level', color: 'from-amber-500 to-yellow-500' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-2xl overflow-hidden relative"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogIDxkZWZzPgogICAgPHBhdHRlcm5QYXRoIGlkPSJncmlkIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgICA8cGF0aCBkPSJNIDQwIDAgTCAwIDAgTCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPgogICAgPC9wYXR0ZXJuPgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+Cjwvc3ZnPg==')] opacity-50" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <img src={user.avatar ?? ''} alt={user.name} className="w-16 h-16 rounded-full border-4 border-white/30 shadow-lg" />
          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <div className="flex gap-3 mt-1">
              <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">Level {user.level ?? 0}</div>
              <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium capitalize">{user.riskTolerance ?? 'moderate'}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-full w-fit mx-auto mb-3 shadow-md`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="text-xl font-bold">{stat.value}</div>
              <div className="text-white/80 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Achievements</h3>
          <div className="flex gap-2 flex-wrap">
            {(user.achievements ?? []).map(ach => (
              <motion.div 
                key={ach.id} 
                whileHover={{ scale: 1.1 }}
                className="bg-white/20 px-3 py-1 rounded-full text-sm flex items-center gap-1"
              >
                <span>{ach.icon}</span>
                {ach.name}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

const PortfolioModal: React.FC<{
  user: User | null;
  pitches: PrototypePitch[];
  isOpen: boolean;
  onClose: () => void;
}> = ({ user, pitches, isOpen, onClose }) => {
  if (!isOpen) return null;
  if (!user) return null;

  const totalInvested = (user.investments ?? []).reduce((sum, inv) => sum + inv.amount, 0);
  const totalReturns = (user.investments ?? []).reduce((sum, inv) => sum + (inv.returnAmount ?? 0), 0);
  const activeInvestments = (user.investments ?? []).filter(inv => inv.status === 'active');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 50 }}
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Your Portfolio</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-emerald-50 p-4 rounded-lg shadow-sm">
              <h4 className="font-semibold mb-2 flex items-center gap-2"><DollarSign className="h-5 w-5 text-emerald-600" /> Total Invested</h4>
              <p className="text-3xl font-bold text-emerald-600">${totalInvested.toLocaleString()}</p>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg shadow-sm">
              <h4 className="font-semibold mb-2 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-indigo-600" /> Total Returns</h4>
              <p className="text-3xl font-bold text-indigo-600">${totalReturns.toLocaleString()}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg shadow-sm">
              <h4 className="font-semibold mb-2 flex items-center gap-2"><Briefcase className="h-5 w-5 text-purple-600" /> Active Investments</h4>
              <p className="text-3xl font-bold text-purple-600">{activeInvestments.length}</p>
            </div>
          </div>

          <h3 className="text-xl font-semibold mb-4">Investment History</h3>
          <div className="space-y-4">
            {activeInvestments.map(inv => {
              const pitch = pitches.find(p => p.id === inv.pitchId);
              if (!pitch) return null;
              return (
                <div key={inv.id} className="bg-gray-50 p-4 rounded-lg shadow-sm flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{pitch.title}</h4>
                    <p className="text-sm text-gray-600">{inv.date.toLocaleDateString()} • {inv.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{inv.amount.toLocaleString()} pts</p>
                    {inv.returnAmount && (
                      <p className={`text-sm ${inv.returnAmount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        Return: {inv.returnAmount > 0 ? '+' : ''}{inv.returnAmount.toLocaleString()} pts
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            {activeInvestments.length === 0 && (
              <div className="text-center py-8 text-gray-500">No active investments</div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Main Component
const PrototypePitches: React.FC<{
  pitches?: PrototypePitch[];
  onInvest: (pitchId: string, amount: number) => void;
  onGoalReached: (pitchId: string) => void;
  user: User | null;
}> = ({ pitches: initialPitches = REAL_PITCHES, onInvest, onGoalReached, user }) => {
  const [pitches, setPitches] = useState<PrototypePitch[]>(initialPitches);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPitch, setSelectedPitch] = useState<PrototypePitch | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showInvestModal, setShowInvestModal] = useState(false);
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [investmentAmount, setInvestmentAmount] = useState(100);
  const [filter, setFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'relevance' | 'score' | 'funding' | 'deadline'>('relevance');

  useEffect(() => {
    setPitches(initialPitches);
  }, [initialPitches]);

  const handleViewPitch = useCallback(async (pitch: PrototypePitch) => {
    setSelectedPitch(pitch);
    setShowDetailModal(true);
  }, []);

  const handleInvest = useCallback((pitch: PrototypePitch) => {
    setSelectedPitch(pitch);
    setInvestmentAmount(pitch.minInvestment ?? 100);
    setShowInvestModal(true);
  }, []);

  const handleInvestSubmit = useCallback(async () => {
    if (!selectedPitch) return;

    setLoading(true);
    setError(null);
    try {
      const result = await mockBackendService.investInPitch(selectedPitch.id, investmentAmount, user?.id ?? '');
      
      if (result.success) {
        const newFunding = selectedPitch.currentFunding + investmentAmount;
        setPitches(prev => prev.map(p => 
          p.id === selectedPitch.id 
            ? { ...p, currentFunding: newFunding }
            : p
        ));

        onInvest(selectedPitch.id, investmentAmount);

        if (newFunding >= selectedPitch.fundingGoal) {
          onGoalReached(selectedPitch.id);
        }

        setShowInvestModal(false);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Investment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedPitch, investmentAmount, user?.id, onInvest, onGoalReached]);

  const sortedPitches = useMemo(() => {
    let sorted = [...(pitches ?? [])];
    if (filter !== 'all') {
      sorted = sorted.filter(pitch => pitch.difficulty === filter);
    }
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      sorted = sorted.filter(pitch => 
        pitch.title.toLowerCase().includes(lowerQuery) || 
        pitch.description.toLowerCase().includes(lowerQuery) ||
        (pitch.tags ?? []).some(tag => tag.toLowerCase().includes(lowerQuery))
      );
    }
    switch (sortBy) {
      case 'score':
        sorted.sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0));
        break;
      case 'funding':
        sorted.sort((a, b) => (b.currentFunding / b.fundingGoal) - (a.currentFunding / a.fundingGoal));
        break;
      case 'deadline':
        sorted.sort((a, b) => {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return a.deadline.getTime() - b.deadline.getTime();
        });
        break;
      default:
        break;
    }
    return sorted;
  }, [pitches, filter, searchQuery, sortBy]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader className="h-16 w-16 text-indigo-600 animate-spin mx-auto" />
          <div className="text-3xl font-bold text-gray-700">Loading Investment Opportunities...</div>
          <p className="text-gray-500">Preparing premium pitches for you</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto space-y-4">
          <AlertCircle className="h-20 w-20 text-rose-500 mx-auto" />
          <h2 className="text-3xl font-bold text-rose-700">Error Occurred</h2>
          <p className="text-rose-600">{error}</p>
          <button
            onClick={() => setError(null)}
            className="px-8 py-3 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-xl font-medium shadow-md"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader className="h-16 w-16 text-indigo-600 animate-spin mx-auto" />
          <div className="text-3xl font-bold text-gray-700">Loading User...</div>
          <p className="text-gray-500">Please wait while we load your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            SHARK TANK INVESTOR
          </h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowPortfolioModal(true)}
              className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow-sm hover:shadow-md"
            >
              <Briefcase className="h-4 w-4" />
              Portfolio
            </button>
            <img src={user.avatar ?? ''} alt={user.name} className="w-10 h-10 rounded-full border-2 border-indigo-300" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto space-y-8 py-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4"
        >
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover real Shark Tank success stories and invest in proven winners to build your portfolio.
          </p>
        </motion.div>

        <UserStats user={user} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Filter className="h-5 w-5 text-indigo-600" /> Filters</h3>
            <div className="flex gap-2 flex-wrap justify-center">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(level => (
                <button
                  key={level}
                  onClick={() => setFilter(level)}
                  className={`px-4 py-2 rounded-full font-medium transition-all shadow-sm ${
                    filter === level
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Search className="h-5 w-5 text-indigo-600" /> Search & Sort</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <input 
                  type="text"
                  placeholder="Search pitches, tags..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:outline-none pl-10"
                />
                <Search className="h-5 w-5 text-gray-400 absolute left-3 top-3.5" />
              </div>
              <select 
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
                className="px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:outline-none bg-white"
              >
                <option value="relevance">Relevance</option>
                <option value="score">Highest Score</option>
                <option value="funding">Funding Progress</option>
                <option value="deadline">Nearest Deadline</option>
              </select>
            </div>
          </motion.div>
        </div>

        <motion.div 
          layout 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {sortedPitches.map((pitch, index) => (
              <PitchCard 
                key={pitch.id}
                pitch={pitch}
                onView={() => handleViewPitch(pitch)}
                onInvest={() => handleInvest(pitch)}
                userPoints={user.totalScore ?? 0}
              />
            ))}
            {sortedPitches.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full text-center py-16"
              >
                <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700">No pitches found</h3>
                <p className="text-gray-500 mt-2">Try adjusting your search or filters</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {selectedPitch && (
          <PitchDetailModal
            pitch={selectedPitch}
            isOpen={showDetailModal}
            onClose={() => setShowDetailModal(false)}
            onInvest={handleInvest}
            user={user}
          />
        )}

        <AnimatePresence>
          {showInvestModal && selectedPitch && (
            <InvestModal 
              pitch={selectedPitch}
              amount={investmentAmount}
              onAmountChange={setInvestmentAmount}
              onSubmit={handleInvestSubmit}
              onClose={() => setShowInvestModal(false)}
              userPoints={user.totalScore ?? 0}
            />
          )}
        </AnimatePresence>

        <PortfolioModal 
          user={user}
          pitches={pitches}
          isOpen={showPortfolioModal}
          onClose={() => setShowPortfolioModal(false)}
        />
      </div>
    </div>
  );
};

export default PrototypePitches;