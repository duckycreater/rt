import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { User as UserIcon, Star, Trophy, Target, Edit, Save, Camera, Crown, CreditCard, AlertCircle } from 'lucide-react';
import { User, Pitch, Badge } from '../types';
import { getUserSubscription, getUserOrders } from '../utils/stripe';
import { getProductByPriceId, formatPrice } from '../stripe-config';

interface UserProfileProps {
  user: User;
  pitches: Pitch[];
  onUserUpdate: (user: User) => void;
  onShowSubscription?: () => void;
}

const availableAvatars = ['😊', '😎', '🤓', '😄', '🥳', '🚀', '⭐', '🎯', '💡', '🔥'];

const isImageAvatar = (avatar: string): boolean => {
  return avatar.startsWith('data:') || avatar.startsWith('https:') || avatar.startsWith('http:');
};

const EditProfile: React.FC<{
  formData: { name: string; age: string; avatar: string; bio: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; age: string; avatar: string; bio: string }>>;
  handleAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSave: () => void;
  setIsEditing: (editing: boolean) => void;
  availableAvatars: string[];
  isImageAvatar: (avatar: string) => boolean;
}> = ({ formData, setFormData, handleAvatarChange, handleSave, setIsEditing, availableAvatars, isImageAvatar }) => {
  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl p-8"
      >
        <div className="text-center space-y-4 mb-8">
          <div className="bg-gradient-to-r from-primary-500 to-purple-500 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
            <UserIcon className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Edit Profile</h1>
          <p className="text-gray-600">Update your information</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="name">
              Your Name *
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              maxLength={50}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter your name"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              aria-required="true"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="age">
              Age (1-100)
            </label>
            <input
              id="age"
              type="number"
              value={formData.age}
              onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
              min="1"
              max="100"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Avatar
            </label>
            <div className="flex flex-col items-center space-y-4">
              <div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-full overflow-hidden">
                {isImageAvatar(formData.avatar) ? (
                  <img 
                    src={formData.avatar} 
                    alt="Avatar preview" 
                    className="w-full h-full object-cover rounded-full" 
                  />
                ) : (
                  <span className="text-8xl">{formData.avatar}</span>
                )}
              </div>
              <label className="flex items-center space-x-2 bg-primary-500 text-white px-6 py-3 rounded-xl cursor-pointer hover:bg-primary-600 transition-colors">
                <Camera className="h-5 w-5" />
                <span>Upload Custom Image</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleAvatarChange} 
                />
              </label>
              <div className="text-sm text-gray-600">or choose an emoji</div>
              <div className="grid grid-cols-5 gap-3">
                {availableAvatars.map(avatar => (
                  <motion.button
                    key={avatar}
                    type="button"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setFormData(prev => ({ ...prev, avatar }))}
                    className={`p-4 text-2xl rounded-xl border-2 transition-all ${
                      formData.avatar === avatar
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {avatar}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="bio">
              Bio (Optional)
            </label>
            <textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Tell us about yourself, your interests, or your goals..."
              rows={4}
              maxLength={200}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-right text-sm text-gray-500 mt-1">{formData.bio.length}/200</p>
          </div>

          <div className="flex justify-between pt-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(false)}
              className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSave}
              disabled={!formData.name.trim()}
              className={`px-8 py-3 rounded-xl font-medium transition-all flex items-center space-x-2 ${
                formData.name.trim()
                  ? 'bg-gradient-to-r from-primary-500 to-purple-500 text-white hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Save className="h-5 w-5" />
              <span>Save Changes</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const ProfileHeader: React.FC<{
  user: User;
  isImageAvatar: (avatar: string) => boolean;
  setIsEditing: (editing: boolean) => void;
}> = ({ user, isImageAvatar, setIsEditing }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-primary-500 to-purple-500 rounded-2xl p-8 text-white relative overflow-hidden"
    >
      <div className="absolute inset-0 opacity-10">
        <img
          src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200"
          alt="Background pattern"
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="relative flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="bg-white bg-opacity-20 p-4 rounded-full w-24 h-24 flex items-center justify-center overflow-hidden">
            {isImageAvatar(user.avatar) ? (
              <img 
                src={user.avatar} 
                alt={`${user.name}'s avatar`}
                className="w-full h-full rounded-full object-cover" 
              />
            ) : (
              <span className="text-6xl">{user.avatar}</span>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <p className="text-lg opacity-90">Age {user.age ?? 'unknown'} • Level {user.level ?? 1}</p>
            {user.bio && <p className="mt-2 opacity-80">{user.bio}</p>}
            {user.streakDays > 0 && (
              <p className="mt-1 text-sm opacity-90">🔥 {user.streakDays} day learning streak!</p>
            )}
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsEditing(true)}
          className="bg-white bg-opacity-20 p-3 rounded-xl hover:bg-opacity-30 transition-all flex items-center space-x-2"
          aria-label="Edit profile"
        >
          <Edit className="h-5 w-5" />
          <span>Edit</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

const StatsGrid: React.FC<{
  stats: Array<{ label: string; value: string | number; icon: React.ComponentType<{ className?: string }> }>;
}> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white rounded-xl p-6 shadow-lg text-center"
        >
          <div className="bg-gradient-to-r from-primary-100 to-purple-100 p-3 rounded-xl mb-3 inline-block">
            <stat.icon className="h-6 w-6 text-primary-600" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
          <p className="text-sm text-gray-600">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );
};

const SubscriptionStatus: React.FC<{
  subscription: any;
  loadingSubscription: boolean;
  subscriptionDetails: any;
  onShowSubscription?: () => void;
  error: string | null;
}> = ({ subscription, loadingSubscription, subscriptionDetails, onShowSubscription, error }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white rounded-2xl p-8 shadow-lg"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <Crown className="h-6 w-6 mr-2 text-duolingo-yellow" />
        Subscription Status
      </h2>
      
      {error ? (
        <div className="text-center py-8 text-red-600 flex flex-col items-center">
          <AlertCircle className="h-8 w-8 mb-2" />
          <p>{error}</p>
        </div>
      ) : loadingSubscription ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-duolingo-green mx-auto"></div>
          <p className="text-duolingo-gray-600 mt-2">Loading subscription details...</p>
        </div>
      ) : subscriptionDetails ? (
        <div className="space-y-4">
          <div className="bg-duolingo-green/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-duolingo-green">{subscriptionDetails.displayName} Plan</h3>
                <p className="text-duolingo-gray-600">{subscriptionDetails.description}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-duolingo-green">
                  {formatPrice(subscriptionDetails.price, subscriptionDetails.currency)}
                </div>
                <div className="text-sm text-duolingo-gray-600">/{subscriptionDetails.interval}</div>
              </div>
            </div>
            
            {subscription.current_period_end && (
              <div className="text-sm text-duolingo-gray-600">
                <p>Status: <span className="font-medium text-duolingo-green capitalize">{subscription.subscription_status}</span></p>
                <p>Next billing: {new Date(subscription.current_period_end * 1000).toLocaleDateString()}</p>
                {subscription.cancel_at_period_end && (
                  <p className="text-duolingo-red font-medium">Will cancel at period end</p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="bg-duolingo-gray-100 p-6 rounded-xl mb-4">
            <Crown className="h-12 w-12 text-duolingo-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-duolingo-gray-800 mb-2">Free Plan</h3>
            <p className="text-duolingo-gray-600 mb-4">You're currently on the free plan</p>
            {onShowSubscription && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onShowSubscription}
                className="bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white px-6 py-3 rounded-xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all"
              >
                Upgrade Now
              </motion.button>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

const OrderHistory: React.FC<{
  orders: any[];
}> = ({ orders }) => {
  if (orders.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white rounded-2xl p-8 shadow-lg"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <CreditCard className="h-6 w-6 mr-2 text-duolingo-blue" />
        Order History
      </h2>
      <div className="space-y-4">
        {orders.slice(0, 5).map((order) => (
          <div key={order.order_id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="font-semibold text-gray-800">Order #{order.order_id}</p>
              <p className="text-sm text-gray-600">
                {new Date(order.order_date).toLocaleDateString()} • {order.payment_status}
              </p>
            </div>
            <div className="text-right">
              <div className="font-bold text-duolingo-green">
                ${(order.amount_total / 100).toFixed(2)}
              </div>
              <div className="text-xs text-gray-500 uppercase">{order.currency}</div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const LearningProgress: React.FC<{
  learningProgress: User['learningProgress'];
}> = ({ learningProgress }) => {
  if (!learningProgress) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-white rounded-2xl p-8 shadow-lg"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Learning Progress</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="bg-gradient-to-r from-success-100 to-success-200 p-4 rounded-xl mb-3 inline-block">
            <span className="text-2xl">📚</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{learningProgress.totalLessonsCompleted}</p>
          <p className="text-sm text-gray-600">Lessons Completed</p>
        </div>
        <div className="text-center">
          <div className="bg-gradient-to-r from-accent-100 to-accent-200 p-4 rounded-xl mb-3 inline-block">
            <span className="text-2xl">🎯</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{learningProgress.pointsFromLearning}</p>
          <p className="text-sm text-gray-600">Learning Points</p>
        </div>
        <div className="text-center">
          <div className="bg-gradient-to-r from-purple-100 to-purple-200 p-4 rounded-xl mb-3 inline-block">
            <span className="text-2xl">📖</span>
          </div>
          <p className="text-2xl font-bold text-gray-800 capitalize">{learningProgress.currentModule}</p>
          <p className="text-sm text-gray-600">Current Module</p>
        </div>
      </div>
    </motion.div>
  );
};

const AchievementBadges: React.FC<{
  badges: Badge[];
}> = ({ badges }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="bg-white rounded-2xl p-8 shadow-lg"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Achievement Badges</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {badges.map((badge, index) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * index }}
            className={`p-4 rounded-xl text-center transition-all ${
              badge.earned
                ? 'bg-gradient-to-r from-success-50 to-success-100 border-2 border-success-200'
                : 'bg-gray-50 border-2 border-gray-200 opacity-60'
            }`}
          >
            <div className="text-3xl mb-2">{badge.icon}</div>
            <h3 className={`font-semibold text-sm ${badge.earned ? 'text-success-800' : 'text-gray-600'}`}>
              {badge.name}
            </h3>
            <p className={`text-xs ${badge.earned ? 'text-success-600' : 'text-gray-500'}`}>
              {badge.description}
            </p>
            {badge.earned && badge.dateEarned && (
              <p className="text-xs text-success-500 mt-1">
                Earned {badge.dateEarned.toLocaleDateString()}
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const RecentPitches: React.FC<{
  pitches: Pitch[];
}> = ({ pitches }) => {
  if (pitches.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      className="bg-white rounded-2xl p-8 shadow-lg"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Pitches</h2>
      <div className="space-y-4">
        {pitches.slice(0, 5).map((pitch, index) => (
          <motion.div
            key={pitch.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * index }}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
          >
            <div>
              <h3 className="font-semibold text-gray-800">{pitch.title}</h3>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs">
                  {pitch.category}
                </span>
                {pitch.rejected && (
                  <span className="bg-error-100 text-error-700 px-2 py-1 rounded-full text-xs">
                    Rejected
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              {pitch.averageScore && !pitch.rejected ? (
                <>
                  <div className="text-lg font-bold text-primary-600">
                    {pitch.averageScore.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-500">Average Score</div>
                  {pitch.pointsEarned && (
                    <div className="text-xs text-success-600">+{pitch.pointsEarned} pts</div>
                  )}
                </>
              ) : pitch.rejected ? (
                <div className="text-sm text-error-600">Not Evaluated</div>
              ) : (
                <div className="text-sm text-gray-500">Pending</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const UserProfile: React.FC<UserProfileProps> = ({ user, pitches, onUserUpdate, onShowSubscription }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [subscription, setSubscription] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: user.name || '',
    age: user.age?.toString() ?? '',
    avatar: user.avatar || availableAvatars[0],
    bio: user.bio || '',
  });

  useEffect(() => {
    const fetchSubscriptionData = async () => {
      setLoadingSubscription(true);
      setError(null);
      try {
        const [subData, orderData] = await Promise.all([
          getUserSubscription(),
          getUserOrders()
        ]);
        setSubscription(subData);
        setOrders(orderData);
      } catch (err) {
        console.error('Error fetching subscription data:', err);
        setError('Failed to load subscription data. Please try again later.');
      } finally {
        setLoadingSubscription(false);
      }
    };

    fetchSubscriptionData();
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) return;

    let ageNum = parseInt(formData.age, 10);
    if (isNaN(ageNum) || ageNum < 1) ageNum = 16;
    else if (ageNum > 100) ageNum = 100;

    const updatedUser: User = {
      ...user,
      name: formData.name.trim(),
      age: ageNum,
      avatar: formData.avatar,
      bio: formData.bio.trim(),
    };

    onUserUpdate(updatedUser);
    setIsEditing(false);
  };

  const userPitches = useMemo(() => pitches.filter(p => p.averageScore !== undefined), [pitches]);

  const avgScore = useMemo(() => {
    return userPitches.length > 0 
      ? userPitches.reduce((sum, p) => sum + (p.averageScore || 0), 0) / userPitches.length 
      : 0;
  }, [userPitches]);

  const bestScore = useMemo(() => {
    return userPitches.length > 0 ? Math.max(...userPitches.map(p => p.averageScore || 0)) : 0;
  }, [userPitches]);

  const getSubscriptionDetails = () => {
    if (!subscription?.price_id) return null;
    const product = getProductByPriceId(subscription.price_id);
    if (!product) return null;
    
    return {
      ...product,
      displayName: `${product.name} ${product.interval === 'year' ? 'Annual' : 'Monthly'}`
    };
  };

  const subscriptionDetails = getSubscriptionDetails();

  const stats = [
    { label: 'Pitches Created', value: pitches.length, icon: Target },
    { label: 'Average Score', value: avgScore.toFixed(1), icon: Star },
    { label: 'Best Score', value: bestScore.toFixed(1), icon: Trophy },
    { label: 'Level', value: user.level ?? 1, icon: UserIcon },
  ];

  if (isEditing) {
    return (
      <EditProfile
        formData={formData}
        setFormData={setFormData}
        handleAvatarChange={handleAvatarChange}
        handleSave={handleSave}
        setIsEditing={setIsEditing}
        availableAvatars={availableAvatars}
        isImageAvatar={isImageAvatar}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <ProfileHeader user={user} isImageAvatar={isImageAvatar} setIsEditing={setIsEditing} />
      <StatsGrid stats={stats} />
      <SubscriptionStatus
        subscription={subscription}
        loadingSubscription={loadingSubscription}
        subscriptionDetails={subscriptionDetails}
        onShowSubscription={onShowSubscription}
        error={error}
      />
      <OrderHistory orders={orders} />
      <LearningProgress learningProgress={user.learningProgress} />
      <AchievementBadges badges={user.badges ?? []} />
      <RecentPitches pitches={pitches} />
    </div>
  );
};

export default UserProfile;