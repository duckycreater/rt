import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Play, CheckCircle, Star, Trophy, Target, Brain, Zap, Award, Clock, Users, Lightbulb, ArrowRight, Lock } from 'lucide-react';
import { User, LearningModule, Lesson } from '../types';
import { learningModules } from '../data/learningModules';

interface LearningProps {
  user: User;
  onLearningComplete: (pointsEarned: number) => void;
  onUserUpdate: (user: User) => void;
}

const Learning: React.FC<LearningProps> = ({ user, onLearningComplete, onUserUpdate }) => {
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const isModuleUnlocked = (module: LearningModule) => {
    return user.level >= module.requiredLevel;
  };

  const isLessonCompleted = (lessonId: string) => {
    return user.learningProgress.completedLessons.includes(lessonId);
  };

  const handleStartLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    if (lesson.type === 'quiz' && lesson.quiz) {
      setCurrentQuestionIndex(0);
      setUserAnswers([]);
      setShowResults(false);
    }
  };

  const handleQuizAnswer = (answerIndex: number) => {
    const newAnswers = [...userAnswers, answerIndex];
    setUserAnswers(newAnswers);

    if (selectedLesson?.quiz && currentQuestionIndex < selectedLesson.quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz completed
      calculateQuizResults(newAnswers);
    }
  };

  const calculateQuizResults = (answers: number[]) => {
    if (!selectedLesson?.quiz) return;

    let correctAnswers = 0;
    answers.forEach((answer, index) => {
      if (answer === selectedLesson.quiz!.questions[index].correctAnswer) {
        correctAnswers++;
      }
    });

    const score = (correctAnswers / selectedLesson.quiz.questions.length) * 100;
    setQuizScore(score);
    setShowResults(true);

    // Update user progress
    if (score >= selectedLesson.quiz.passingScore) {
      const updatedUser = {
        ...user,
        learningProgress: {
          ...user.learningProgress,
          completedLessons: [...user.learningProgress.completedLessons, selectedLesson.id],
          totalLessonsCompleted: user.learningProgress.totalLessonsCompleted + 1,
          quizScores: {
            ...user.learningProgress.quizScores,
            [selectedLesson.id]: score
          },
          perfectQuizzes: score === 100 ? user.learningProgress.perfectQuizzes + 1 : user.learningProgress.perfectQuizzes,
          pointsFromLearning: user.learningProgress.pointsFromLearning + selectedLesson.pointsReward
        }
      };

      onUserUpdate(updatedUser);
      onLearningComplete(selectedLesson.pointsReward);
    }
  };

  const handleCompleteLesson = () => {
    if (!selectedLesson) return;

    const updatedUser = {
      ...user,
      learningProgress: {
        ...user.learningProgress,
        completedLessons: [...user.learningProgress.completedLessons, selectedLesson.id],
        totalLessonsCompleted: user.learningProgress.totalLessonsCompleted + 1,
        pointsFromLearning: user.learningProgress.pointsFromLearning + selectedLesson.pointsReward
      }
    };

    onUserUpdate(updatedUser);
    onLearningComplete(selectedLesson.pointsReward);
    setSelectedLesson(null);
  };

  if (selectedLesson) {
    if (selectedLesson.type === 'quiz' && selectedLesson.quiz && !showResults) {
      const currentQuestion = selectedLesson.quiz.questions[currentQuestionIndex];
      
      return (
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-card-hover p-8 border-4 border-duolingo-blue/20"
          >
            <div className="text-center mb-8">
              <div className="bg-duolingo-blue/20 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Brain className="h-8 w-8 text-duolingo-blue" />
              </div>
              <h2 className="text-2xl font-bold text-duolingo-gray-800 font-display">
                {selectedLesson.title}
              </h2>
              <p className="text-duolingo-gray-600">
                Question {currentQuestionIndex + 1} of {selectedLesson.quiz.questions.length}
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-duolingo-gray-50 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4">
                  {currentQuestion.question}
                </h3>
                {currentQuestion.image && (
                  <img 
                    src={currentQuestion.image} 
                    alt="Question illustration" 
                    className="w-full h-48 object-cover rounded-xl mb-4"
                  />
                )}
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleQuizAnswer(index)}
                    className="w-full p-4 text-left bg-duolingo-gray-100 hover:bg-duolingo-blue/10 rounded-2xl border-2 border-duolingo-gray-200 hover:border-duolingo-blue transition-all font-medium"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-duolingo-blue/20 rounded-full flex items-center justify-center font-bold text-duolingo-blue">
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span>{option}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      );
    }

    if (showResults && selectedLesson.quiz) {
      const passed = quizScore >= selectedLesson.quiz.passingScore;
      
      return (
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-card-hover p-8 border-4 border-duolingo-green/20 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className={`p-6 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center ${
                passed ? 'bg-duolingo-green/20' : 'bg-duolingo-red/20'
              }`}
            >
              {passed ? (
                <Trophy className="h-12 w-12 text-duolingo-green" />
              ) : (
                <Target className="h-12 w-12 text-duolingo-red" />
              )}
            </motion.div>

            <h2 className="text-3xl font-bold text-duolingo-gray-800 mb-4 font-display">
              {passed ? 'Congratulations!' : 'Keep Learning!'}
            </h2>
            
            <div className="bg-duolingo-gray-50 rounded-2xl p-6 mb-6">
              <div className="text-4xl font-bold text-duolingo-blue mb-2">
                {quizScore.toFixed(1)}%
              </div>
              <p className="text-duolingo-gray-600">
                You scored {quizScore.toFixed(1)}% on this quiz
                {passed && ` and earned ${selectedLesson.pointsReward} points!`}
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setSelectedLesson(null);
                setShowResults(false);
              }}
              className="bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white px-8 py-4 rounded-2xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all"
            >
              Continue Learning
            </motion.button>
          </motion.div>
        </div>
      );
    }

    // Regular lesson content
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-card-hover p-8 border-4 border-duolingo-green/20"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSelectedLesson(null)}
                className="p-2 text-duolingo-gray-600 hover:text-duolingo-gray-800 rounded-xl hover:bg-duolingo-gray-100 transition-colors"
              >
                ←
              </button>
              <div>
                <h2 className="text-2xl font-bold text-duolingo-gray-800 font-display">
                  {selectedLesson.title}
                </h2>
                <p className="text-duolingo-gray-600">
                  {selectedLesson.duration} minutes • {selectedLesson.pointsReward} points
                </p>
              </div>
            </div>
          </div>

          <div className="prose max-w-none">
            {selectedLesson.image && (
              <img 
                src={selectedLesson.image} 
                alt={selectedLesson.title}
                className="w-full h-64 object-cover rounded-2xl mb-6"
              />
            )}
            
            <div className="text-duolingo-gray-700 text-lg leading-relaxed whitespace-pre-wrap">
              {selectedLesson.content}
            </div>
          </div>

          <div className="mt-8 text-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCompleteLesson}
              className="bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white px-8 py-4 rounded-2xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all flex items-center space-x-2 mx-auto"
            >
              <CheckCircle className="h-6 w-6" />
              <span>Complete Lesson</span>
              <Star className="h-6 w-6" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (selectedModule) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <button
            onClick={() => setSelectedModule(null)}
            className="mb-4 p-2 text-duolingo-gray-600 hover:text-duolingo-gray-800 rounded-xl hover:bg-duolingo-gray-100 transition-colors"
          >
            ← Back to Modules
          </button>
          
          <div className="bg-gradient-to-r from-duolingo-green/10 to-duolingo-blue/10 rounded-3xl p-8">
            <div className="text-6xl mb-4">{selectedModule.icon}</div>
            <h1 className="text-4xl font-bold text-duolingo-gray-800 font-display">
              {selectedModule.title}
            </h1>
            <p className="text-duolingo-gray-600 text-lg mt-4">
              {selectedModule.description}
            </p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {selectedModule.lessons.map((lesson, index) => {
            const isCompleted = isLessonCompleted(lesson.id);
            const isLocked = index > 0 && !isLessonCompleted(selectedModule.lessons[index - 1].id);
            
            return (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: isLocked ? 0 : -5 }}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all ${
                  isLocked 
                    ? 'opacity-50 cursor-not-allowed border-duolingo-gray-200' 
                    : isCompleted
                    ? 'border-duolingo-green hover:shadow-xl cursor-pointer'
                    : 'border-duolingo-blue/20 hover:border-duolingo-blue hover:shadow-xl cursor-pointer'
                }`}
                onClick={() => !isLocked && handleStartLesson(lesson)}
              >
                <div className="relative h-48">
                  {lesson.image ? (
                    <img 
                      src={lesson.image} 
                      alt={lesson.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-duolingo-blue/20 to-duolingo-purple/20 flex items-center justify-center">
                      <BookOpen className="h-16 w-16 text-duolingo-blue/50" />
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  
                  <div className="absolute top-4 right-4">
                    {isLocked ? (
                      <Lock className="h-6 w-6 text-white" />
                    ) : isCompleted ? (
                      <CheckCircle className="h-6 w-6 text-duolingo-green" />
                    ) : (
                      <Play className="h-6 w-6 text-white" />
                    )}
                  </div>
                  
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-white mb-1">{lesson.title}</h3>
                    <div className="flex items-center space-x-3 text-sm text-gray-200">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{lesson.duration} min</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4" />
                        <span>{lesson.pointsReward} pts</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      lesson.type === 'quiz' ? 'bg-duolingo-purple/10 text-duolingo-purple' :
                      lesson.type === 'video' ? 'bg-duolingo-red/10 text-duolingo-red' :
                      lesson.type === 'interactive' ? 'bg-duolingo-orange/10 text-duolingo-orange' :
                      'bg-duolingo-green/10 text-duolingo-green'
                    }`}>
                      {lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1)}
                    </span>
                    
                    {isCompleted && (
                      <div className="flex items-center space-x-1 text-duolingo-green">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Completed</span>
                      </div>
                    )}
                  </div>

                  {isLocked && (
                    <div className="text-center text-duolingo-gray-500 text-sm">
                      Complete the previous lesson to unlock
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="text-6xl mb-4">📚</div>
        <h1 className="text-4xl font-bold text-duolingo-gray-800 font-display">
          Learning Center
        </h1>
        <p className="text-duolingo-gray-600 text-lg">
          Master entrepreneurship and business skills through interactive lessons
        </p>
      </motion.div>

      {/* Progress Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-r from-duolingo-green/10 to-duolingo-blue/10 rounded-2xl p-6"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="bg-duolingo-green/20 p-3 rounded-full w-fit mx-auto mb-2">
              <BookOpen className="h-6 w-6 text-duolingo-green" />
            </div>
            <div className="text-2xl font-bold text-duolingo-gray-800">
              {user.learningProgress.totalLessonsCompleted}
            </div>
            <div className="text-sm text-duolingo-gray-600">Lessons Completed</div>
          </div>
          
          <div className="text-center">
            <div className="bg-duolingo-blue/20 p-3 rounded-full w-fit mx-auto mb-2">
              <Star className="h-6 w-6 text-duolingo-blue" />
            </div>
            <div className="text-2xl font-bold text-duolingo-gray-800">
              {user.learningProgress.pointsFromLearning}
            </div>
            <div className="text-sm text-duolingo-gray-600">Learning Points</div>
          </div>
          
          <div className="text-center">
            <div className="bg-duolingo-purple/20 p-3 rounded-full w-fit mx-auto mb-2">
              <Trophy className="h-6 w-6 text-duolingo-purple" />
            </div>
            <div className="text-2xl font-bold text-duolingo-gray-800">
              {user.learningProgress.perfectQuizzes}
            </div>
            <div className="text-sm text-duolingo-gray-600">Perfect Quizzes</div>
          </div>
          
          <div className="text-center">
            <div className="bg-duolingo-orange/20 p-3 rounded-full w-fit mx-auto mb-2">
              <Target className="h-6 w-6 text-duolingo-orange" />
            </div>
            <div className="text-2xl font-bold text-duolingo-gray-800">
              {user.level}
            </div>
            <div className="text-sm text-duolingo-gray-600">Current Level</div>
          </div>
        </div>
      </motion.div>

      {/* Learning Modules */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {learningModules.map((module, index) => {
          const isUnlocked = isModuleUnlocked(module);
          const completedLessons = module.lessons.filter(lesson => 
            isLessonCompleted(lesson.id)
          ).length;
          const progress = (completedLessons / module.lessons.length) * 100;
          
          return (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: isUnlocked ? -5 : 0 }}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all ${
                isUnlocked 
                  ? 'border-duolingo-green/20 hover:border-duolingo-green hover:shadow-xl cursor-pointer'
                  : 'border-duolingo-gray-200 opacity-60 cursor-not-allowed'
              }`}
              onClick={() => isUnlocked && setSelectedModule(module)}
            >
              <div className="relative h-48">
                <img 
                  src={module.image} 
                  alt={module.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                    module.difficulty === 'beginner' ? 'bg-duolingo-green text-white' :
                    module.difficulty === 'intermediate' ? 'bg-duolingo-yellow text-white' :
                    'bg-duolingo-red text-white'
                  }`}>
                    {module.difficulty}
                  </span>
                </div>
                
                <div className="absolute top-4 right-4">
                  {isUnlocked ? (
                    <div className="bg-duolingo-green/20 p-2 rounded-full">
                      <CheckCircle className="h-6 w-6 text-duolingo-green" />
                    </div>
                  ) : (
                    <div className="bg-duolingo-gray-500/20 p-2 rounded-full">
                      <Lock className="h-6 w-6 text-white" />
                    </div>
                  )}
                </div>
                
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-xl font-bold text-white mb-1">{module.title}</h3>
                  <p className="text-sm text-gray-200">{module.lessons.length} lessons</p>
                </div>
              </div>

              <div className="p-6">
                <p className="text-duolingo-gray-600 mb-4 line-clamp-2">
                  {module.description}
                </p>

                {isUnlocked ? (
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-duolingo-gray-600">Progress</span>
                      <span className="font-bold text-duolingo-green">
                        {completedLessons}/{module.lessons.length}
                      </span>
                    </div>
                    <div className="w-full bg-duolingo-gray-200 rounded-full h-2">
                      <motion.div
                        className="bg-duolingo-green h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-duolingo-yellow" />
                        <span>{module.pointsReward} points</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4 text-duolingo-blue" />
                        <span>{module.lessons.reduce((sum, lesson) => sum + lesson.duration, 0)} min</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="bg-duolingo-gray-100 rounded-xl p-4">
                      <Lock className="h-8 w-8 text-duolingo-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-duolingo-gray-600">
                        Requires Level {module.requiredLevel}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Learning;