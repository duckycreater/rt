import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Calendar, AlertCircle, Clock, Zap, Star, Trophy, Target, Globe, Heart, CheckCircle, XCircle } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

// To fix the 'Multiple GoTrueClient instances detected' warning, we create a singleton Supabase client
const getSupabase = () => {
  if (!window.supabase) {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Supabase URL and anon key must be defined in environment variables');
    }

    window.supabase = createClient(supabaseUrl, supabaseAnonKey);
  }
  return window.supabase;
};

// Constants
const RATE_LIMIT_TIME = 60 * 1000; // 1 minute
const MIN_AGE = 13;
const MAX_AGE = 25;
const MAX_BIO_LENGTH = 200;

// Interfaces
interface UserType {
  email: string;
  name?: string;
  age?: number;
  avatar?: string;
  bio?: string;
  language?: 'en' | 'zh' | 'vi';
  accountType?: 'student' | 'teacher';
}

interface AuthProps {
  onAuthSuccess: (user: UserType) => void;
}

// Supabase Authentication Functions
// Note: To fix 'Database error saving new user', check your Supabase dashboard under Database > Triggers.
// Look for triggers on auth.users (e.g., handle_new_user). Ensure the function correctly inserts all metadata fields
// into your profiles table. Make sure columns are nullable, have defaults, or are properly cast (e.g., (new.raw_user_meta_data->>'age')::integer for number fields).
// Common issues: Mismatched column names (e.g., 'full_name' vs 'name'), missing columns in INSERT, type mismatches.
async function signUp(
  email: string,
  password: string,
  name: string,
  age: number,
  avatar: string,
  bio: string,
  language: 'en' | 'zh' | 'vi',
  accountType: 'student' | 'teacher'
): Promise<{ user: UserType | null; session: any | null }> {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        age,
        avatar,
        bio,
        language,
        accountType,
      },
    },
  });
  if (error) throw error;

  if (!data.user) {
    return { user: null, session: null };
  }

  return {
    user: {
      email: data.user.email ?? '',
      name: data.user.user_metadata?.name,
      age: data.user.user_metadata?.age,
      avatar: data.user.user_metadata?.avatar,
      bio: data.user.user_metadata?.bio,
      language: data.user.user_metadata?.language,
      accountType: data.user.user_metadata?.accountType,
    },
    session: data.session,
  };
}

async function signIn(email: string, password: string): Promise<UserType> {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  if (!data.user) throw new Error('No user returned from sign-in');

  return {
    email: data.user.email ?? '',
    name: data.user.user_metadata?.name,
    age: data.user.user_metadata?.age,
    avatar: data.user.user_metadata?.avatar,
    bio: data.user.user_metadata?.bio,
    language: data.user.user_metadata?.language,
    accountType: data.user.user_metadata?.accountType,
  };
}

async function resetPassword(email: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin,
  });
  if (error) throw error;
}

async function updatePassword(newPassword: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

// Utility Functions
function checkEmailRateLimit(): { canSend: boolean; waitTime: number } {
  const lastReset = localStorage.getItem('last-reset-time');
  if (lastReset) {
    const timeSince = Date.now() - parseInt(lastReset);
    if (timeSince < RATE_LIMIT_TIME) {
      return { canSend: false, waitTime: Math.ceil((RATE_LIMIT_TIME - timeSince) / 1000) };
    }
  }
  localStorage.setItem('last-reset-time', Date.now().toString());
  return { canSend: true, waitTime: 0 };
}

const availableAvatars = ['😊', '😎', '🤓', '😄', '🥳', '🚀', '⭐', '🎯', '💡', '🔥'];

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
];

// Translation Texts
const translations = {
  en: {
    welcome: 'Welcome Back!',
    join: 'Join the Tank!',
    signInSubtitle: 'Sign in to continue your journey',
    signUpSubtitle: 'Create your account to get started',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    email: 'Email Address',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    name: 'Full Name',
    age: 'Age',
    language: 'Preferred Language',
    accountType: 'Account Type',
    student: 'Student',
    teacher: 'Teacher',
    avatar: 'Choose Your Avatar',
    bio: 'Bio (Optional)',
    createAccount: 'Create Account',
    forgotPassword: 'Forgot Password?',
    resetPassword: 'Reset Password',
    resetPasswordSubtitle: 'Enter your email to receive a reset link',
    sendResetLink: 'Send Reset Link',
    backToLogin: 'Back to Login',
    enterEmail: 'Enter your email',
    enterPassword: 'Enter your password',
    enterConfirmPassword: 'Confirm your password',
    yourName: 'Your name',
    tellAboutYourself: 'Tell us about yourself...',
    createPassword: 'Create a password (min 8 characters)',
    signingIn: 'Signing In...',
    creatingAccount: 'Creating Account...',
    loading: 'Loading...',
    pitchIdeasTitle: 'Pitch Your Ideas',
    pitchIdeasDesc: 'Present your business concepts to AI sharks',
    earnPointsTitle: 'Earn Points & Badges',
    earnPointsDesc: 'Get rewarded for great pitches and learning',
    learnSkillsTitle: 'Learn Business Skills',
    learnSkillsDesc: 'Master entrepreneurship and investment concepts',
    trackProgressTitle: 'Track Progress',
    trackProgressDesc: 'Monitor your growth and achievements',
    botDetected: 'Bot activity detected. Please try again later.',
    formTooFast: 'Form submitted too quickly. Please fill out the form properly.',
    challengeQuestion: 'What is',
    challengePlus: '+',
    challengeEquals: '?',
    incorrectChallenge: 'Incorrect answer to security question.',
    passwordsDontMatch: 'Passwords do not match.',
    passwordTooWeak: 'Password is too weak. Please meet all requirements.',
    emailInvalid: 'Please enter a valid email address.',
    passwordRequirements: 'Password Requirements:',
    minLength: 'At least 8 characters',
    uppercase: 'One uppercase letter',
    lowercase: 'One lowercase letter',
    number: 'One number',
    special: 'One special character',
    passwordMatch: 'Passwords match',
    passwordNoMatch: 'Passwords do not match',
    strongPassword: 'Strong password',
    weakPassword: 'Weak password',
    mediumPassword: 'Medium password',
    bioTooLong: 'Bio must be 200 characters or less',
    ageInvalid: `Age must be between ${MIN_AGE} and ${MAX_AGE}`,
    confirmationSent: 'Check your email for the confirmation link!',
    newPassword: 'New Password',
    confirmNewPassword: 'Confirm New Password',
    updatePassword: 'Update Password',
    updating: 'Updating...',
    passwordUpdated: 'Password updated successfully! You can now sign in.',
  },
  zh: {
    welcome: '欢迎回来！',
    join: '加入鲨鱼池！',
    signInSubtitle: '登录继续您的旅程',
    signUpSubtitle: '创建您的账户开始使用',
    signIn: '登录',
    signUp: '注册',
    email: '电子邮箱',
    password: '密码',
    confirmPassword: '确认密码',
    name: '姓名',
    age: '年龄',
    language: '首选语言',
    accountType: '账户类型',
    student: '学生',
    teacher: '教师',
    avatar: '选择头像',
    bio: '个人简介（可选）',
    createAccount: '创建账户',
    forgotPassword: '忘记密码？',
    resetPassword: '重置密码',
    resetPasswordSubtitle: '输入您的邮箱以接收重置链接',
    sendResetLink: '发送重置链接',
    backToLogin: '返回登录',
    enterEmail: '输入您的邮箱',
    enterPassword: '输入您的密码',
    enterConfirmPassword: '确认您的密码',
    yourName: '您的姓名',
    tellAboutYourself: '告诉我们关于您的信息...',
    createPassword: '创建密码（至少8个字符）',
    signingIn: '登录中...',
    creatingAccount: '创建账户中...',
    loading: '加载中...',
    pitchIdeasTitle: '展示您的想法',
    pitchIdeasDesc: '向AI鲨鱼展示您的商业概念',
    earnPointsTitle: '赚取积分和徽章',
    earnPointsDesc: '因出色的推介和学习获得奖励',
    learnSkillsTitle: '学习商业技能',
    learnSkillsDesc: '掌握创业和投资概念',
    trackProgressTitle: '跟踪进度',
    trackProgressDesc: '监控您的成长和成就',
    botDetected: '检测到机器人活动。请稍后重试。',
    formTooFast: '表单提交太快。请正确填写表单。',
    challengeQuestion: '什么是',
    challengePlus: '+',
    challengeEquals: '？',
    incorrectChallenge: '安全问题答案不正确。',
    passwordsDontMatch: '密码不匹配。',
    passwordTooWeak: '密码太弱。请满足所有要求。',
    emailInvalid: '请输入有效的电子邮箱地址。',
    passwordRequirements: '密码要求：',
    minLength: '至少8个字符',
    uppercase: '一个大写字母',
    lowercase: '一个小写字母',
    number: '一个数字',
    special: '一个特殊字符',
    passwordMatch: '密码匹配',
    passwordNoMatch: '密码不匹配',
    strongPassword: '强密码',
    weakPassword: '弱密码',
    mediumPassword: '中等密码',
    bioTooLong: '个人简介必须少于200个字符',
    ageInvalid: `年龄必须在 ${MIN_AGE} 和 ${MAX_AGE} 之间`,
    confirmationSent: '检查您的电子邮件以获取确认链接！',
    newPassword: '新密码',
    confirmNewPassword: '确认新密码',
    updatePassword: '更新密码',
    updating: '更新中...',
    passwordUpdated: '密码更新成功！现在您可以登录。',
  },
  vi: {
    welcome: 'Chào Mừng Trở Lại!',
    join: 'Tham Gia Bể Cá Mập!',
    signInSubtitle: 'Đăng nhập để tiếp tục hành trình',
    signUpSubtitle: 'Tạo tài khoản để bắt đầu',
    signIn: 'Đăng Nhập',
    signUp: 'Đăng Ký',
    email: 'Địa Chỉ Email',
    password: 'Mật Khẩu',
    confirmPassword: 'Xác Nhận Mật Khẩu',
    name: 'Họ Tên',
    age: 'Tuổi',
    language: 'Ngôn Ngữ Ưa Thích',
    accountType: 'Loại Tài Khoản',
    student: 'Học Sinh',
    teacher: 'Giáo Viên',
    avatar: 'Chọn Hình Đại Diện',
    bio: 'Tiểu Sử (Tùy Chọn)',
    createAccount: 'Tạo Tài Khoản',
    forgotPassword: 'Quên Mật Khẩu?',
    resetPassword: 'Đặt Lại Mật Khẩu',
    resetPasswordSubtitle: 'Nhập email để nhận liên kết đặt lại',
    sendResetLink: 'Gửi Liên Kết Đặt Lại',
    backToLogin: 'Quay Lại Đăng Nhập',
    enterEmail: 'Nhập email của bạn',
    enterPassword: 'Nhập mật khẩu của bạn',
    enterConfirmPassword: 'Xác nhận mật khẩu của bạn',
    yourName: 'Tên của bạn',
    tellAboutYourself: 'Hãy kể về bản thân bạn...',
    createPassword: 'Tạo mật khẩu (tối thiểu 8 ký tự)',
    signingIn: 'Đang Đăng Nhập...',
    creatingAccount: 'Đang Tạo Tài Khoản...',
    loading: 'Đang Tải...',
    pitchIdeasTitle: 'Trình Bày Ý Tưởng',
    pitchIdeasDesc: 'Trình bày ý tưởng kinh doanh với AI sharks',
    earnPointsTitle: 'Kiếm Điểm & Huy Hiệu',
    earnPointsDesc: 'Nhận thưởng cho những bài thuyết trình tuyệt vời',
    learnSkillsTitle: 'Học Kỹ Năng Kinh Doanh',
    learnSkillsDesc: 'Thành thạo khái niệm khởi nghiệp và đầu tư',
    trackProgressTitle: 'Theo Dõi Tiến Độ',
    trackProgressDesc: 'Giám sát sự phát triển và thành tích của bạn',
    botDetected: 'Phát hiện hoạt động bot. Vui lòng thử lại sau.',
    formTooFast: 'Form được submit quá nhanh. Vui lòng điền form đúng cách.',
    challengeQuestion: 'Bao nhiêu là',
    challengePlus: '+',
    challengeEquals: '?',
    incorrectChallenge: 'Câu trả lời sai cho câu hỏi bảo mật.',
    passwordsDontMatch: 'Mật khẩu không khớp.',
    passwordTooWeak: 'Mật khẩu quá yếu. Vui lòng đáp ứng tất cả yêu cầu.',
    emailInvalid: 'Vui lòng nhập địa chỉ email hợp lệ.',
    passwordRequirements: 'Yêu cầu mật khẩu:',
    minLength: 'Ít nhất 8 ký tự',
    uppercase: 'Một chữ cái viết hoa',
    lowercase: 'Một chữ cái viết thường',
    number: 'Một số',
    special: 'Một ký tự đặc biệt',
    passwordMatch: 'Mật khẩu khớp',
    passwordNoMatch: 'Mật khẩu không khớp',
    strongPassword: 'Mật khẩu mạnh',
    weakPassword: 'Mật khẩu yếu',
    mediumPassword: 'Mật khẩu trung bình',
    bioTooLong: 'Tiểu sử phải dưới 200 ký tự',
    ageInvalid: `Tuổi phải từ ${MIN_AGE} đến ${MAX_AGE}`,
    confirmationSent: 'Kiểm tra email của bạn để lấy liên kết xác nhận!',
    newPassword: 'Mật Khẩu Mới',
    confirmNewPassword: 'Xác Nhận Mật Khẩu Mới',
    updatePassword: 'Cập Nhật Mật Khẩu',
    updating: 'Đang Cập Nhật...',
    passwordUpdated: 'Mật khẩu đã cập nhật thành công! Bây giờ bạn có thể đăng nhập.',
  },
};

// Reusable Components
const InputField: React.FC<{
  label: string;
  name: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  icon?: React.ComponentType<{ className: string }>;
  showToggle?: boolean;
  isVisible?: boolean;
  onToggle?: () => void;
  min?: number;
  max?: number;
}> = ({ label, name, value, onChange, type = 'text', placeholder, required, icon: Icon, showToggle, isVisible, onToggle, min, max }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full ${Icon ? 'pl-12' : 'pl-4'} ${showToggle ? 'pr-14' : 'pr-4'} py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium`}
        placeholder={placeholder}
        required={required}
        aria-label={label}
        min={min}
        max={max}
      />
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
        >
          {isVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      )}
    </div>
  </div>
);

const SelectField: React.FC<{
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
}> = ({ label, name, value, onChange, options }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
      aria-label={label}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

// Main Component
const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'zh' | 'vi'>(
    (localStorage.getItem('language') as 'en' | 'zh' | 'vi') || 'en'
  );
  const [formStartTime, setFormStartTime] = useState(Date.now());
  const [honeyPot, setHoneyPot] = useState('');
  const [challengeNum1, setChallengeNum1] = useState(0);
  const [challengeNum2, setChallengeNum2] = useState(0);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    age: 16,
    avatar: availableAvatars[0],
    bio: '',
    language: currentLanguage,
    accountType: 'student' as 'student' | 'teacher',
  });

  // Handle auth state changes for password recovery
  useEffect(() => {
    const supabase = getSupabase();
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setShowResetPassword(true);
        setShowForgotPassword(false);
        setIsSignUp(false);
        setError('');
        setSuccess('');
      } else if (event === 'SIGNED_IN' && session?.user) {
        onAuthSuccess({
          email: session.user.email ?? '',
          name: session.user.user_metadata?.name,
          age: session.user.user_metadata?.age,
          avatar: session.user.user_metadata?.avatar,
          bio: session.user.user_metadata?.bio,
          language: session.user.user_metadata?.language,
          accountType: session.user.user_metadata?.accountType,
        });
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [onAuthSuccess]);

  // Initialize form
  useEffect(() => {
    setFormStartTime(Date.now());
    setChallengeNum1(Math.floor(Math.random() * 10) + 1);
    setChallengeNum2(Math.floor(Math.random() * 10) + 1);
  }, []);

  // Persist language
  useEffect(() => {
    localStorage.setItem('language', currentLanguage);
  }, [currentLanguage]);

  const getLanguageText = (key: string, lang: 'en' | 'zh' | 'vi' = currentLanguage) => {
    const text = translations[lang]?.[key] || translations.en[key] || key;
    if (!translations[lang]?.[key] && process.env.NODE_ENV === 'development') {
      console.warn(`Missing translation for key "${key}" in language "${lang}"`);
    }
    return text;
  };

  const features = [
    { icon: Target, title: getLanguageText('pitchIdeasTitle'), description: getLanguageText('pitchIdeasDesc'), color: 'from-blue-500 to-blue-600' },
    { icon: Trophy, title: getLanguageText('earnPointsTitle'), description: getLanguageText('earnPointsDesc'), color: 'from-yellow-500 to-yellow-600' },
    { icon: Star, title: getLanguageText('learnSkillsTitle'), description: getLanguageText('learnSkillsDesc'), color: 'from-purple-500 to-purple-600' },
    { icon: Heart, title: getLanguageText('trackProgressTitle'), description: getLanguageText('trackProgressDesc'), color: 'from-red-500 to-red-600' },
  ];

  const isValidEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
  };

  const calculatePasswordStrength = (password: string) => {
    const validation = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    setPasswordValidation(validation);
    const score = Object.values(validation).filter(Boolean).length;
    setPasswordStrength(score);
    return score;
  };

  const getPasswordStrengthText = (strength: number) => {
    if (strength < 3) return getLanguageText('weakPassword');
    if (strength < 5) return getLanguageText('mediumPassword');
    return getLanguageText('strongPassword');
  };

  const getPasswordStrengthColor = (strength: number) => {
    if (strength < 3) return 'text-red-500 bg-red-500/10';
    if (strength < 5) return 'text-orange-500 bg-orange-500/10';
    return 'text-green-500 bg-green-500/10';
  };

  const passwordsMatch = formData.password === formData.confirmPassword;
  const isPasswordStrong = passwordStrength >= 4;

  const validateBotChecks = () => {
    const timeSpent = Date.now() - formStartTime;
    if (honeyPot !== '') return getLanguageText('botDetected');
    if (timeSpent < 5000) return getLanguageText('formTooFast');
    if (parseInt(challengeAnswer) !== challengeNum1 + challengeNum2) return getLanguageText('incorrectChallenge');
    return null;
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
      age: 16,
      avatar: availableAvatars[0],
      bio: '',
      language: currentLanguage,
      accountType: 'student',
    });
    setPasswordStrength(0);
    setPasswordValidation({ length: false, uppercase: false, lowercase: false, number: false, special: false });
    setChallengeAnswer('');
    setFormStartTime(Date.now());
    setChallengeNum1(Math.floor(Math.random() * 10) + 1);
    setChallengeNum2(Math.floor(Math.random() * 10) + 1);
    setHoneyPot('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const botError = validateBotChecks();
      if (botError) {
        setError(botError);
        setIsLoading(false);
        return;
      }

      if (isSignUp && formData.password !== formData.confirmPassword) {
        setError(getLanguageText('passwordsDontMatch'));
        setIsLoading(false);
        return;
      }

      if (isSignUp && !isPasswordStrong) {
        setError(getLanguageText('passwordTooWeak'));
        setIsLoading(false);
        return;
      }

      if (!isValidEmail(formData.email)) {
        setError(getLanguageText('emailInvalid'));
        setIsLoading(false);
        return;
      }

      if (isSignUp && (formData.age < MIN_AGE || formData.age > MAX_AGE)) {
        setError(getLanguageText('ageInvalid'));
        setIsLoading(false);
        return;
      }

      if (isSignUp && formData.bio.length > MAX_BIO_LENGTH) {
        setError(getLanguageText('bioTooLong'));
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');
      setSuccess('');

      try {
        if (isSignUp) {
          const { user, session } = await signUp(
            formData.email,
            formData.password,
            formData.name,
            formData.age,
            formData.avatar,
            formData.bio,
            formData.language,
            formData.accountType
          );
          if (session && user) {
            onAuthSuccess(user);
            resetForm();
          } else {
            setSuccess(getLanguageText('confirmationSent'));
          }
        } else {
          const user = await signIn(formData.email, formData.password);
          onAuthSuccess(user);
          resetForm();
        }
      } catch (error: any) {
        console.error('Auth error:', error);
        setError(
          error.message.includes('wait') || error.message.includes('rate limit')
            ? `⏱️ ${error.message}`
            : error.message || 'An error occurred during authentication'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isSignUp, formData, honeyPot, formStartTime, challengeAnswer, challengeNum1, challengeNum2, isPasswordStrong, onAuthSuccess]
  );

  const handleForgotPassword = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.email) {
        setError(getLanguageText('emailInvalid'));
        return;
      }

      const botError = validateBotChecks();
      if (botError) {
        setError(botError);
        return;
      }

      const rateLimit = checkEmailRateLimit();
      if (!rateLimit.canSend) {
        setError(`⏱️ Please wait ${rateLimit.waitTime} seconds before requesting another password reset email.`);
        return;
      }

      setIsLoading(true);
      setError('');
      setSuccess('');

      try {
        await resetPassword(formData.email);
        setSuccess('Password reset email sent! Check your inbox.');
        setShowForgotPassword(false);
        resetForm();
      } catch (error: any) {
        console.error('Password reset error:', error);
        setError(
          error.message.includes('wait') || error.message.includes('rate limit')
            ? `⏱️ ${error.message}`
            : error.message || 'Failed to send password reset email'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [formData.email, honeyPot, formStartTime, challengeAnswer, challengeNum1, challengeNum2]
  );

  const handleUpdatePassword = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (newPassword !== confirmNewPassword) {
        setError(getLanguageText('passwordsDontMatch'));
        return;
      }

      if (calculatePasswordStrength(newPassword) < 4) {
        setError(getLanguageText('passwordTooWeak'));
        return;
      }

      setIsLoading(true);
      setError('');
      setSuccess('');

      try {
        await updatePassword(newPassword);
        setSuccess(getLanguageText('passwordUpdated'));
        setShowResetPassword(false);
        resetForm();
      } catch (error: any) {
        console.error('Update password error:', error);
        setError(error.message || 'Failed to update password');
      } finally {
        setIsLoading(false);
      }
    },
    [newPassword, confirmNewPassword]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({
        ...prev,
        [name]: name === 'age' ? parseInt(value) || MIN_AGE : value,
      }));
      if (name === 'password') calculatePasswordStrength(value);
      setError('');
      setSuccess('');
    },
    []
  );

  const handleLanguageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentLanguage(e.target.value as 'en' | 'zh' | 'vi');
    setFormData((prev) => ({ ...prev, language: e.target.value as 'en' | 'zh' | 'vi' }));
  }, []);

  // Reset Password Form (New Password)
  if (showResetPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full border border-gray-200"
        >
          <div className="flex justify-end mb-6">
            <SelectField
              label={getLanguageText('language')}
              name="language"
              value={currentLanguage}
              onChange={handleLanguageChange}
              options={languages.map((lang) => ({ value: lang.code, label: `${lang.flag} ${lang.name}` }))}
            />
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{getLanguageText('resetPassword')}</h2>
            <p className="text-gray-600">Enter your new password below.</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-3"
              >
                <AlertCircle className="h-5 w-5" />
                <span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl mb-6"
              >
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleUpdatePassword} className="space-y-6">
            <InputField
              label={getLanguageText('newPassword')}
              name="newPassword"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                calculatePasswordStrength(e.target.value);
                setError('');
              }}
              type={showNewPassword ? 'text' : 'password'}
              placeholder={getLanguageText('createPassword')}
              required
              icon={Lock}
              showToggle
              isVisible={showNewPassword}
              onToggle={() => setShowNewPassword(!showNewPassword)}
            />
            {newPassword && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{getLanguageText('passwordRequirements')}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${getPasswordStrengthColor(passwordStrength)}`}>
                    {getPasswordStrengthText(passwordStrength)}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  {[
                    { key: 'length', text: getLanguageText('minLength') },
                    { key: 'uppercase', text: getLanguageText('uppercase') },
                    { key: 'lowercase', text: getLanguageText('lowercase') },
                    { key: 'number', text: getLanguageText('number') },
                    { key: 'special', text: getLanguageText('special') },
                  ].map(({ key, text }) => (
                    <div key={key} className="flex items-center space-x-2">
                      {passwordValidation[key as keyof typeof passwordValidation] ? (
                        <CheckCircle className="h-3 w-3 text-green-500" />
                      ) : (
                        <XCircle className="h-3 w-3 text-gray-400" />
                      )}
                      <span className={passwordValidation[key as keyof typeof passwordValidation] ? 'text-green-500' : 'text-gray-500'}>
                        {text}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      passwordStrength < 3 ? 'bg-red-500' : passwordStrength < 5 ? 'bg-orange-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${(passwordStrength / 5) * 100}%` }}
                  />
                </div>
              </div>
            )}
            <InputField
              label={getLanguageText('confirmNewPassword')}
              name="confirmNewPassword"
              value={confirmNewPassword}
              onChange={(e) => {
                setConfirmNewPassword(e.target.value);
                setError('');
              }}
              type={showConfirmNewPassword ? 'text' : 'password'}
              placeholder={getLanguageText('enterConfirmPassword')}
              required
              icon={Lock}
              showToggle
              isVisible={showConfirmNewPassword}
              onToggle={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
            />
            {confirmNewPassword && (
              <div className="flex items-center space-x-2 text-sm mt-2">
                {newPassword === confirmNewPassword ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-500" />
                )}
                <span className={newPassword === confirmNewPassword ? 'text-green-500' : 'text-red-500'}>
                  {newPassword === confirmNewPassword ? getLanguageText('passwordMatch') : getLanguageText('passwordNoMatch')}
                </span>
              </div>
            )}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? getLanguageText('updating') : getLanguageText('updatePassword')}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setShowResetPassword(false)}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200"
            >
              {getLanguageText('backToLogin')}
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Forgot Password Form
  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full border border-gray-200"
        >
          <div className="flex justify-end mb-6">
            <SelectField
              label={getLanguageText('language')}
              name="language"
              value={currentLanguage}
              onChange={handleLanguageChange}
              options={languages.map((lang) => ({ value: lang.code, label: `${lang.flag} ${lang.name}` }))}
            />
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{getLanguageText('resetPassword')}</h2>
            <p className="text-gray-600">{getLanguageText('resetPasswordSubtitle')}</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-3"
              >
                {error.includes('⏱️') || error.includes('bot') || error.includes('form') || error.includes('incorrect') ? (
                  <Clock className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl mb-6"
              >
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleForgotPassword} className="space-y-6">
            <input
              type="text"
              name="honeypot"
              value={honeyPot}
              onChange={(e) => setHoneyPot(e.target.value)}
              style={{ display: 'none' }}
              tabIndex={-1}
              autoComplete="off"
            />
            <InputField
              label={getLanguageText('email')}
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              type="email"
              placeholder={getLanguageText('enterEmail')}
              required
              icon={Mail}
            />
            <InputField
              label={`${getLanguageText('challengeQuestion')} ${challengeNum1} ${getLanguageText('challengePlus')} ${challengeNum2} ${getLanguageText('challengeEquals')}`}
              name="challenge"
              value={challengeAnswer}
              onChange={(e) => setChallengeAnswer(e.target.value)}
              type="number"
              required
            />
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? getLanguageText('loading') : getLanguageText('sendResetLink')}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setShowForgotPassword(false)}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200"
            >
              {getLanguageText('backToLogin')}
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Main Auth Form
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding & Features */}
        <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="flex items-center justify-center lg:justify-start space-x-3 mb-6"
            >
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-xl shadow-lg">
                <Zap className="h-10 w-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-800">Mini Shark Tank</h1>
                <p className="text-blue-500 font-bold">Teen Edition</p>
              </div>
            </motion.div>
            <p className="text-2xl text-gray-700 mb-3 font-bold">The Ultimate Pitch Training Platform</p>
            <p className="text-gray-600 text-lg">
              Practice your entrepreneurial skills, get AI feedback, and learn from the best!
            </p>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="relative">
            <img
              src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Business presentation"
              className="rounded-xl shadow-lg w-full h-64 object-cover border-4 border-white"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-500/20 to-transparent rounded-xl"></div>
          </motion.div>

          <div className="grid grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all border border-gray-200"
              >
                <div className={`bg-gradient-to-br ${feature.color} p-3 rounded-lg mb-3 inline-block shadow-lg`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-800 text-sm">{feature.title}</h3>
                <p className="text-xs text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Side - Auth Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl shadow-lg p-8 border border-gray-200"
        >
          <div className="flex justify-end mb-6">
            <SelectField
              label={getLanguageText('language')}
              name="language"
              value={currentLanguage}
              onChange={handleLanguageChange}
              options={languages.map((lang) => ({ value: lang.code, label: `${lang.flag} ${lang.name}` }))}
            />
          </div>

          <div className="text-center mb-8">
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-4xl mb-4">
              🦈
            </motion.div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{isSignUp ? getLanguageText('join') : getLanguageText('welcome')}</h2>
            <p className="text-gray-600">{isSignUp ? getLanguageText('signUpSubtitle') : getLanguageText('signInSubtitle')}</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-3"
              >
                {error.includes('⏱️') || error.includes('bot') || error.includes('form') || error.includes('incorrect') ? (
                  <Clock className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl mb-6"
              >
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => {
                setIsSignUp(false);
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${
                !isSignUp ? 'bg-white text-blue-500 shadow-md' : 'text-gray-600 hover:text-gray-800'
              }`}
              aria-label={getLanguageText('signIn')}
            >
              {getLanguageText('signIn')}
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${
                isSignUp ? 'bg-white text-blue-500 shadow-md' : 'text-gray-600 hover:text-gray-800'
              }`}
              aria-label={getLanguageText('signUp')}
            >
              {getLanguageText('signUp')}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!isSignUp ? (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <input
                  type="text"
                  name="honeypot"
                  value={honeyPot}
                  onChange={(e) => setHoneyPot(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                />
                <InputField
                  label={getLanguageText('email')}
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  type="email"
                  placeholder={getLanguageText('enterEmail')}
                  required
                  icon={Mail}
                />
                <InputField
                  label={getLanguageText('password')}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={getLanguageText('enterPassword')}
                  required
                  icon={Lock}
                  showToggle
                  isVisible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                />
                <InputField
                  label={`${getLanguageText('challengeQuestion')} ${challengeNum1} ${getLanguageText('challengePlus')} ${challengeNum2} ${getLanguageText('challengeEquals')}`}
                  name="challenge"
                  value={challengeAnswer}
                  onChange={(e) => setChallengeAnswer(e.target.value)}
                  type="number"
                  required
                />
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-blue-500 hover:text-blue-600 font-medium"
                    aria-label={getLanguageText('forgotPassword')}
                  >
                    {getLanguageText('forgotPassword')}
                  </button>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      {getLanguageText('signingIn')}
                    </span>
                  ) : (
                    getLanguageText('signIn')
                  )}
                </motion.button>
              </motion.form>
            ) : (
              <motion.form
                key="signup"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <input
                  type="text"
                  name="honeypot"
                  value={honeyPot}
                  onChange={(e) => setHoneyPot(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                />
                <div className="grid grid-cols-2 gap-4">
                  <InputField
                    label={getLanguageText('name')}
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={getLanguageText('yourName')}
                    required
                  />
                  <InputField
                    label={getLanguageText('age')}
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    type="number"
                    min={MIN_AGE}
                    max={MAX_AGE}
                    required
                  />
                </div>
                <InputField
                  label={getLanguageText('email')}
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  type="email"
                  placeholder={getLanguageText('enterEmail')}
                  required
                  icon={Mail}
                />
                {formData.email && (
                  <div className="flex items-center space-x-2 text-sm">
                    {isValidEmail(formData.email) ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className={isValidEmail(formData.email) ? 'text-green-500' : 'text-red-500'}>
                      {isValidEmail(formData.email) ? 'Valid email' : 'Invalid email format'}
                    </span>
                  </div>
                )}
                <InputField
                  label={getLanguageText('password')}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={getLanguageText('createPassword')}
                  required
                  icon={Lock}
                  showToggle
                  isVisible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                />
                {isSignUp && formData.password && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{getLanguageText('passwordRequirements')}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getPasswordStrengthColor(passwordStrength)}`}>
                        {getPasswordStrengthText(passwordStrength)}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-xs">
                      {[
                        { key: 'length', text: getLanguageText('minLength') },
                        { key: 'uppercase', text: getLanguageText('uppercase') },
                        { key: 'lowercase', text: getLanguageText('lowercase') },
                        { key: 'number', text: getLanguageText('number') },
                        { key: 'special', text: getLanguageText('special') },
                      ].map(({ key, text }) => (
                        <div key={key} className="flex items-center space-x-2">
                          {passwordValidation[key as keyof typeof passwordValidation] ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : (
                            <XCircle className="h-3 w-3 text-gray-400" />
                          )}
                          <span className={passwordValidation[key as keyof typeof passwordValidation] ? 'text-green-500' : 'text-gray-500'}>
                            {text}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          passwordStrength < 3 ? 'bg-red-500' : passwordStrength < 5 ? 'bg-orange-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${(passwordStrength / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
                <InputField
                  label={getLanguageText('confirmPassword')}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder={getLanguageText('enterConfirmPassword')}
                  required
                  icon={Lock}
                  showToggle
                  isVisible={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                />
                {formData.confirmPassword && (
                  <div className="flex items-center space-x-2 text-sm mt-2">
                    {passwordsMatch ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className={passwordsMatch ? 'text-green-500' : 'text-red-500'}>
                      {passwordsMatch ? getLanguageText('passwordMatch') : getLanguageText('passwordNoMatch')}
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <SelectField
                    label={getLanguageText('language')}
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    options={languages.map((lang) => ({ value: lang.code, label: `${lang.flag} ${lang.name}` }))}
                  />
                  <SelectField
                    label={getLanguageText('accountType')}
                    name="accountType"
                    value={formData.accountType}
                    onChange={handleInputChange}
                    options={[
                      { value: 'student', label: getLanguageText('student') },
                      { value: 'teacher', label: getLanguageText('teacher') },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">{getLanguageText('avatar')}</label>
                  <div className="grid grid-cols-5 gap-2">
                    {availableAvatars.map((avatar) => (
                      <motion.button
                        key={avatar}
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setFormData((prev) => ({ ...prev, avatar }))}
                        className={`p-3 text-2xl rounded-xl border-2 transition-all ${
                          formData.avatar === avatar ? 'border-blue-500 bg-blue-500/10 shadow-md' : 'border-gray-200 hover:border-gray-300'
                        }`}
                        aria-label={`Select avatar ${avatar}`}
                      >
                        {avatar}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">{getLanguageText('bio')}</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    placeholder={getLanguageText('tellAboutYourself')}
                    maxLength={MAX_BIO_LENGTH}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
                    aria-label={getLanguageText('bio')}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.bio.length}/{MAX_BIO_LENGTH} characters
                  </p>
                </div>
                <InputField
                  label={`${getLanguageText('challengeQuestion')} ${challengeNum1} ${getLanguageText('challengePlus')} ${challengeNum2} ${getLanguageText('challengeEquals')}`}
                  name="challenge"
                  value={challengeAnswer}
                  onChange={(e) => setChallengeAnswer(e.target.value)}
                  type="number"
                  required
                />
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading || (isSignUp && (!isPasswordStrong || !passwordsMatch || !isValidEmail(formData.email)))}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      {getLanguageText('creatingAccount')}
                    </span>
                  ) : (
                    getLanguageText('createAccount')
                  )}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;