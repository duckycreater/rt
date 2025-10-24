import { LearningModule } from '../types';

export const learningModules: LearningModule[] = [
  {
    id: 'business_basics',
    title: 'Business Fundamentals',
    description: 'Learn the core concepts of business and entrepreneurship',
    icon: '🏢',
    lessons: [
      {
        id: 'what_is_business',
        title: 'What is Business?',
        content: `A business is an organization that provides goods or services to customers in exchange for money. The main goal of most businesses is to make a profit while solving problems for their customers.

Key Components of Business:
• Products or Services: What you offer to customers
• Customers: People who buy your products or services  
• Revenue: Money earned from sales
• Expenses: Costs of running the business
• Profit: Revenue minus expenses

Types of Businesses:
1. Product-based: Sell physical items (clothing, electronics, food)
2. Service-based: Provide services (consulting, cleaning, education)
3. Digital: Online products or services (apps, websites, courses)

Every successful business starts with identifying a problem that people have and creating a solution that they're willing to pay for.`,
        type: 'reading',
        pointsReward: 50,
        duration: 10,
        image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800'
      },
      {
        id: 'business_models',
        title: 'Business Models',
        content: `A business model describes how a company creates, delivers, and captures value. It's your plan for making money.

Common Business Models:

1. **Retail Model**
   - Buy products wholesale, sell at higher price
   - Example: Clothing stores, electronics shops

2. **Subscription Model**  
   - Customers pay recurring fees for ongoing access
   - Example: Netflix, Spotify, software services

3. **Freemium Model**
   - Basic service is free, premium features cost money
   - Example: YouTube, LinkedIn, mobile games

4. **Marketplace Model**
   - Connect buyers and sellers, take commission
   - Example: eBay, Airbnb, Uber

5. **Advertising Model**
   - Free service supported by advertising revenue
   - Example: Google, Facebook, free mobile apps

Choose a model that fits your target customers and the value you provide.`,
        type: 'reading',
        pointsReward: 75,
        duration: 15,
        image: 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=800'
      },
      {
        id: 'business_quiz',
        title: 'Business Basics Quiz',
        content: 'Test your knowledge of business fundamentals',
        type: 'quiz',
        pointsReward: 100,
        duration: 10,
        quiz: {
          questions: [
            {
              id: '1',
              question: 'What is the primary goal of most businesses?',
              options: [
                'To help people',
                'To make profit while solving customer problems',
                'To become famous',
                'To compete with others'
              ],
              correctAnswer: 1,
              explanation: 'While helping people is important, the primary goal of most businesses is to make profit by solving customer problems.',
              points: 25
            },
            {
              id: '2',
              question: 'Which business model charges customers recurring fees?',
              options: [
                'Retail Model',
                'Advertising Model',
                'Subscription Model',
                'Marketplace Model'
              ],
              correctAnswer: 2,
              explanation: 'Subscription models charge customers recurring fees for ongoing access to products or services.',
              points: 25
            },
            {
              id: '3',
              question: 'What is profit?',
              options: [
                'Total money earned',
                'Money spent on expenses',
                'Revenue minus expenses',
                'Number of customers'
              ],
              correctAnswer: 2,
              explanation: 'Profit is calculated by subtracting all expenses from total revenue.',
              points: 25
            },
            {
              id: '4',
              question: 'What should every business start with?',
              options: [
                'A lot of money',
                'A fancy office',
                'Identifying a customer problem',
                'Hiring employees'
              ],
              correctAnswer: 2,
              explanation: 'Every successful business starts by identifying a real problem that customers have and are willing to pay to solve.',
              points: 25
            }
          ],
          passingScore: 70,
          maxAttempts: 3
        }
      }
    ],
    pointsReward: 200,
    requiredLevel: 1,
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'beginner'
  },
  {
    id: 'marketing_essentials',
    title: 'Marketing Essentials',
    description: 'Learn how to reach and attract your target customers',
    icon: '📢',
    lessons: [
      {
        id: 'target_audience',
        title: 'Understanding Your Target Audience',
        content: `Your target audience is the specific group of people most likely to buy your product or service. Understanding them is crucial for business success.

How to Define Your Target Audience:

1. **Demographics**
   - Age, gender, income, education, location
   - Example: "Women aged 25-40 with college degrees"

2. **Psychographics**  
   - Interests, values, lifestyle, personality
   - Example: "Health-conscious, environmentally aware"

3. **Behavioral Patterns**
   - Shopping habits, brand loyalty, usage patterns
   - Example: "Shops online, prefers premium brands"

4. **Pain Points**
   - Problems they face that your product solves
   - Example: "Struggles to find time for healthy meals"

Research Methods:
• Surveys and interviews
• Social media analysis
• Competitor research
• Google Analytics
• Customer feedback

The more specific you are about your target audience, the more effective your marketing will be.`,
        type: 'reading',
        pointsReward: 60,
        duration: 12,
        image: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=800'
      },
      {
        id: 'marketing_channels',
        title: 'Marketing Channels',
        content: `Marketing channels are the different ways you can reach your target audience. Each channel has its own strengths and best use cases.

Digital Marketing Channels:

1. **Social Media Marketing**
   - Facebook, Instagram, TikTok, LinkedIn
   - Great for building brand awareness and engagement
   - Cost-effective for reaching younger audiences

2. **Content Marketing**
   - Blogs, videos, podcasts, infographics
   - Builds trust and establishes expertise
   - Long-term strategy for organic growth

3. **Email Marketing**
   - Direct communication with interested customers
   - High ROI when done correctly
   - Great for nurturing leads and repeat sales

4. **Search Engine Marketing**
   - Google Ads, SEO, local search
   - Reaches people actively searching for solutions
   - Can provide immediate results

5. **Influencer Marketing**
   - Partner with people who have your target audience
   - Builds credibility through trusted voices
   - Effective for reaching niche markets

Traditional Channels:
• Print advertising (newspapers, magazines)
• Radio and TV advertising  
• Direct mail
• Events and trade shows
• Word-of-mouth referrals

Choose channels where your target audience spends their time and attention.`,
        type: 'reading',
        pointsReward: 75,
        duration: 15,
        image: 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=800'
      }
    ],
    pointsReward: 300,
    requiredLevel: 2,
    image: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'intermediate'
  },
  {
    id: 'financial_planning',
    title: 'Financial Planning',
    description: 'Master the numbers side of business - budgets, forecasts, and profitability',
    icon: '💰',
    lessons: [
      {
        id: 'startup_costs',
        title: 'Calculating Startup Costs',
        content: `Startup costs are the expenses required to start your business. Accurately estimating these costs is crucial for planning and securing funding.

Types of Startup Costs:

1. **One-time Costs**
   - Equipment and machinery
   - Initial inventory
   - Legal and licensing fees
   - Website development
   - Initial marketing campaigns

2. **Ongoing Operating Costs**
   - Rent and utilities
   - Employee salaries
   - Insurance
   - Marketing and advertising
   - Software subscriptions

3. **Emergency Fund**
   - 3-6 months of operating expenses
   - Unexpected costs and opportunities
   - Cash flow fluctuations

How to Calculate:
1. List all necessary expenses
2. Research actual costs (get quotes)
3. Add 20-30% buffer for unexpected costs
4. Separate one-time vs. recurring costs
5. Plan for at least 6 months of operations

Common Mistakes:
• Underestimating costs
• Forgetting about taxes
• Not planning for slow initial sales
• Overlooking small recurring expenses

Remember: It's better to overestimate costs than to run out of money!`,
        type: 'reading',
        pointsReward: 80,
        duration: 18,
        image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800'
      }
    ],
    pointsReward: 400,
    requiredLevel: 3,
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'advanced'
  }
];