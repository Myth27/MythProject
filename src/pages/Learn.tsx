import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  CheckCircle2, 
  XCircle,
  Volume2,
  Mic,
  RotateCcw,
  ChevronRight,
  BookOpen,
  Brain,
  MessageCircle,
  Headphones,
  Trophy
} from 'lucide-react';
import { useAppStore } from '../store';
import { Lesson, Course } from '../types';

const Learn: React.FC = () => {
  const navigate = useNavigate();
  const { currentCourse, currentLesson, updateProgress, setCurrentLesson } = useAppStore();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (!currentCourse || !currentLesson) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-4">请先选择课程</h2>
          <button
            onClick={() => navigate('/courses')}
            className="px-6 py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            浏览课程
          </button>
        </div>
      </div>
    );
  }

  const getStepsForLesson = (lesson: Lesson) => {
    switch (lesson.type) {
      case 'vocabulary':
        return lesson.content.words?.map((word: any, index: number) => ({
          type: 'flashcard',
          data: word,
          index
        })) || [];
      case 'grammar':
        return lesson.content.exercises?.map((exercise: any, index: number) => ({
          type: 'quiz',
          data: exercise,
          index
        })) || [];
      case 'speaking':
        return [
          { type: 'speaking', data: { phrase: 'Hello, nice to meet you!', translation: '你好，很高兴认识你！' }, index: 0 },
          { type: 'speaking', data: { phrase: 'Thank you very much!', translation: '非常感谢！' }, index: 1 }
        ];
      case 'listening':
        return [
          { type: 'listening', data: { audio: 'sample', text: 'Hello, how are you?', translation: '你好，你好吗？' }, index: 0 }
        ];
      default:
        return [];
    }
  };

  const steps = getStepsForLesson(currentLesson);
  const currentStepData = steps[currentStep];

  const getLessonIcon = () => {
    switch (currentLesson.type) {
      case 'vocabulary': return <Brain className="h-6 w-6" />;
      case 'grammar': return <BookOpen className="h-6 w-6" />;
      case 'speaking': return <MessageCircle className="h-6 w-6" />;
      case 'listening': return <Headphones className="h-6 w-6" />;
      default: return <BookOpen className="h-6 w-6" />;
    }
  };

  const getLessonTypeLabel = () => {
    const labels: Record<string, string> = {
      vocabulary: '单词记忆',
      grammar: '语法练习',
      speaking: '口语跟读',
      listening: '听力训练'
    };
    return labels[currentLesson.type] || '学习';
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setShowResult(false);
      setSelectedAnswer(null);
      setFlipped(false);
    } else {
      completeLesson();
    }
  };

  const completeLesson = () => {
    setCompleted(true);
    const wordCount = steps.filter(s => s.type === 'flashcard').length;
    updateProgress(currentCourse.id, currentLesson.id, wordCount);
  };

  const handleQuizAnswer = (index: number) => {
    setSelectedAnswer(index);
    const correct = index === currentStepData.data.options.indexOf(currentStepData.data.answer);
    setIsCorrect(correct);
    setShowResult(true);
  };

  const nextLesson = () => {
    const currentIndex = currentCourse.lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex < currentCourse.lessons.length - 1) {
      const next = currentCourse.lessons[currentIndex + 1];
      setCurrentLesson(next);
      setCurrentStep(0);
      setCompleted(false);
      setShowResult(false);
    } else {
      navigate('/courses');
    }
  };

  if (completed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">恭喜完成！</h1>
          <p className="text-gray-600 mb-2">你已完成 <span className="font-semibold text-blue-800">{currentLesson.title}</span></p>
          <p className="text-gray-500 mb-8">继续努力，你的语言能力正在提升！</p>
          
          <div className="space-y-3">
            {currentCourse.lessons.findIndex(l => l.id === currentLesson.id) < currentCourse.lessons.length - 1 ? (
              <button
                onClick={nextLesson}
                className="w-full py-4 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                下一课
                <ChevronRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={() => navigate('/courses')}
                className="w-full py-4 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                返回课程
              </button>
            )}
            <button
              onClick={() => {
                setCompleted(false);
                setCurrentStep(0);
              }}
              className="w-full py-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="h-5 w-5" />
              再学一遍
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate('/courses')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="font-medium">返回</span>
            </button>
            <div className="flex items-center gap-2">
              {getLessonIcon()}
              <span className="font-medium text-gray-700">{getLessonTypeLabel()}</span>
            </div>
            <div className="text-sm text-gray-500">
              {currentStep + 1} / {steps.length}
            </div>
          </div>
          <div className="h-1 bg-gray-100 -mx-4 sm:-mx-6 lg:-mx-8">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentLesson.title}</h1>
          <p className="text-gray-600">{currentCourse.title}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8">
          {currentStepData.type === 'flashcard' && (
            <div className="text-center">
              <div
                className="perspective-1000 cursor-pointer mb-8 mx-auto max-w-md"
                onClick={() => setFlipped(!flipped)}
              >
                <div
                  className={`relative w-full h-64 transition-transform duration-600 transform-style-preserve-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div
                    className="absolute w-full h-full backface-hidden bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex flex-col items-center justify-center p-8"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <span className="text-4xl font-bold text-white mb-4">{currentStepData.data.word}</span>
                    <p className="text-blue-100">点击卡片查看释义</p>
                  </div>
                  <div
                    className="absolute w-full h-full backface-hidden bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex flex-col items-center justify-center p-8 rotate-y-180"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  >
                    <span className="text-2xl font-bold text-white mb-2">{currentStepData.data.meaning}</span>
                    <p className="text-green-100 text-center">{currentStepData.data.example}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setFlipped(!flipped)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2"
                >
                  <Volume2 className="h-5 w-5" />
                  发音
                </button>
                <button
                  onClick={handleNext}
                  className="px-8 py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  {currentStep < steps.length - 1 ? '下一个' : '完成'}
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {currentStepData.type === 'quiz' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
                {currentStepData.data.question}
              </h2>
              <div className="space-y-3 mb-8">
                {currentStepData.data.options.map((option: string, index: number) => {
                  const isSelected = selectedAnswer === index;
                  const isRightAnswer = option === currentStepData.data.answer;
                  
                  let buttonClass = 'w-full p-4 text-left border-2 rounded-xl transition-all';
                  if (showResult) {
                    if (isRightAnswer) {
                      buttonClass += ' border-green-500 bg-green-50';
                    } else if (isSelected && !isRightAnswer) {
                      buttonClass += ' border-red-500 bg-red-50';
                    } else {
                      buttonClass += ' border-gray-200 opacity-50';
                    }
                  } else if (isSelected) {
                    buttonClass += ' border-blue-500 bg-blue-50';
                  } else {
                    buttonClass += ' border-gray-200 hover:border-blue-300 hover:bg-gray-50';
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => !showResult && handleQuizAnswer(index)}
                      disabled={showResult}
                      className={buttonClass}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{option}</span>
                        {showResult && (
                          isRightAnswer ? (
                            <CheckCircle2 className="h-6 w-6 text-green-500" />
                          ) : (
                            isSelected && <XCircle className="h-6 w-6 text-red-500" />
                          )
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              {showResult && (
                <div className="flex justify-center">
                  <button
                    onClick={handleNext}
                    className="px-8 py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    {currentStep < steps.length - 1 ? '下一题' : '完成'}
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {currentStepData.type === 'speaking' && (
            <div className="text-center">
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-8 mb-8">
                <p className="text-2xl font-bold text-purple-900 mb-2">{currentStepData.data.phrase}</p>
                <p className="text-purple-600">{currentStepData.data.translation}</p>
              </div>
              <button
                className="w-24 h-24 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 hover:scale-105 transition-transform shadow-lg"
              >
                <Mic className="h-10 w-10 text-white" />
              </button>
              <p className="text-gray-600 mb-8">点击麦克风跟读句子</p>
              <div className="flex items-center justify-center gap-4">
                <button className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2">
                  <Volume2 className="h-5 w-5" />
                  播放
                </button>
                <button
                  onClick={handleNext}
                  className="px-8 py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  {currentStep < steps.length - 1 ? '下一个' : '完成'}
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {currentStepData.type === 'listening' && (
            <div className="text-center">
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-8 mb-8">
                <button className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 hover:scale-105 transition-transform shadow-lg">
                  <Headphones className="h-8 w-8 text-white" />
                </button>
                <p className="text-orange-600">点击播放音频</p>
              </div>
              <div className="text-lg text-gray-900 mb-8">{currentStepData.data.text}</div>
              <p className="text-gray-500 mb-8">{currentStepData.data.translation}</p>
              <button
                onClick={handleNext}
                className="px-8 py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto"
              >
                {currentStep < steps.length - 1 ? '下一个' : '完成'}
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Learn;
