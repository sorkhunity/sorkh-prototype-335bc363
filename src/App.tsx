import React, { useState, useEffect } from 'react';
import { 
  Sparkles, BookOpen, Bot, Rocket, Award, CheckCircle2, Play, 
  HelpCircle, ChevronLeft, ArrowRight, User, Crown, Flame, 
  Star, Send, RefreshCw, Layers, DollarSign, Lightbulb, Check, X
} from 'lucide-react';
import OrganizationServices from './components/OrganizationServices';
import { INITIAL_COURSES } from './data/mockData';
import { Course, Lesson, BusinessPlan, ChatMessage } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'academy' | 'generator' | 'mentor' | 'saved' | 'pricing'>('academy');
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  
  // User XP & Stats
  const [xp, setXp] = useState(1250);
  const [streak, setStreak] = useState(5);
  const [completedLessons, setCompletedLessons] = useState<string[]>(['l-101']);
  
  // Business Generator State
  const [bizPrompt, setBizPrompt] = useState('');
  const [generatingBiz, setGeneratingBiz] = useState(false);
  const [businessPlans, setBusinessPlans] = useState<BusinessPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<BusinessPlan | null>(null);
  
  // AI Mentor Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'ai', text: 'سلام! من «نوآر» مشاور هوش مصنوعی شما هستم. امروز می‌خواهیم چه کسب‌وکار دیجیتالی یا پرامپتی را با هم خلق کنیم؟', timestamp: 'الان' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load saved plans from db if available
  useEffect(() => {
    db.query('business_plans', { order: { field: 'created_at', dir: 'desc' } })
      .then(res => {
        if (res && res.rows) {
          setBusinessPlans(res.rows);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCompleteLesson = (lessonId: string, courseId: string) => {
    if (!completedLessons.includes(lessonId)) {
      const nextCompleted = [...completedLessons, lessonId];
      setCompletedLessons(nextCompleted);
      const addedXp = 150;
      setXp(prev => prev + addedXp);
      showToast(`تبریک! +${addedXp} امتیاز XP دریافت کردید.`);
    }
  };

  const generateBusinessPlan = async () => {
    if (!bizPrompt.trim()) return;
    setGeneratingBiz(true);
    try {
      const response = await ai.generate(`یک طرح کسب‌وکار کوتاه و جذاب برای نوجوانان و کارآفرینان دیجیتال به زبان فارسی تولید کن بر اساس ایده: "${bizPrompt}". پاسخ را دقیقا به صورت JSON با کلیدهای زیر برگردان: {"businessName": "...", "tagline": "...", "targetAudience": "...", "revenueModel": "...", "pricing": "...", "aiPromptIdea": "...", "estimatedRevenue": "..."}`);
      
      let parsed;
      try {
        const cleaned = response.replace(new RegExp(String.fromCharCode(96,96,96) + "json", "g"), "").replace(new RegExp(String.fromCharCode(96,96,96), "g"), "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = {
          businessName: bizPrompt + ' AI',
          tagline: 'راهکار هوشمند برای موفقیت سریع در دنیای دیجیتال',
          targetAudience: 'جوانان و علاقه‌مندان به تکنولوژی و کسب‌وکار آنلاین',
          revenueModel: 'فروش خدمات اشتراکی و پکیج‌های دیجیتال',
          pricing: '۱۹۹,۰۰۰ تومان در ماه',
          aiPromptIdea: 'تو یک دستیار متخصص فروش هستی که به مشتریان مشاوره می‌دهی...',
          estimatedRevenue: '۱۰ تا ۲۵ میلیون تومان در ماه'
        };
      }

      const newPlan: BusinessPlan = {
        businessName: parsed.businessName || bizPrompt,
        tagline: parsed.tagline || 'کسب‌وکار نوین هوش مصنوعی',
        targetAudience: parsed.targetAudience || 'عموم مخاطبان اینترنت',
        revenueModel: parsed.revenueModel || 'فروش آنلاین',
        pricing: parsed.pricing || 'رایگان / اشتراکی',
        aiPromptIdea: parsed.aiPromptIdea || 'شرح پرامپت هوشمند',
        estimatedRevenue: parsed.estimatedRevenue || '۵ میلیون تومان'
      };

      const saved = await db.insert('business_plans', newPlan);
      setBusinessPlans(prev => [saved, ...prev]);
      setCurrentPlan(saved);
      setGeneratingBiz(false);
      showToast('طرح کسب‌وکار شما با موفقیت خلق شد!');
    } catch {
      setGeneratingBiz(false);
      showToast('خطا در تولید طرح کسب‌وکار. لطفا دوباره تلاش کنید.');
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userText = chatInput;
    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: userText, timestamp: 'الان' };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const reply = await ai.generate(`تو «نوآر» مشاور حرفه‌ای هوش مصنوعی و کسب‌وکار دیجیتال برای نوجوانان و استارتاپ‌ها هستی. پاسخ کوتاه، کاربردی، صمیمی و با ایموجی به زبان فارسی بده به این سوال: "${userText}"`);
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'ai', text: reply || 'چه ایده عالی! بیا این موضوع را بیشتر باز کنیم.', timestamp: 'الان' };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch {
      setChatMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'ai', text: 'متوجه شدم! چطور می‌توانم در اجرای این ایده به شما کمک کنم؟', timestamp: 'الان' }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#0F172A] text-[#F8FAFC] font-sans selection:bg-[#FF5722] selection:text-white" dir="rtl">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 start-6 z-50 flex items-center gap-3 rounded-xl bg-[#FF5722] px-5 py-3 text-white shadow-2xl transition-all animate-bounce">
          <Sparkles className="size-5 shrink-0" />
          <span className="text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Header / Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0F172A]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#FF5722] text-white shadow-lg shadow-[#FF5722]/30">
              <Rocket className="size-6" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white">آکادمی نوآر</h1>
              <p className="text-xs text-slate-400">هوش مصنوعی و ساخت کسب‌وکار دیجیتال</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <button 
              onClick={() => setActiveTab('academy')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'academy' ? 'bg-[#FF5722] text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <BookOpen className="size-4" /> آکادمی آموزشی
            </button>
            <button 
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'generator' ? 'bg-[#FF5722] text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Lightbulb className="size-4" /> سازنده بیزینس AI
            </button>
            <button 
              onClick={() => setActiveTab('mentor')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'mentor' ? 'bg-[#FF5722] text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Bot className="size-4" /> مشاور هوش مصنوعی
            </button>
            <button 
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'saved' ? 'bg-[#FF5722] text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Layers className="size-4" /> طرح‌های من ({businessPlans.length})
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* OrganizationServices Mandatory Integration */}
            <OrganizationServices business="وزارت آموزش و پرورش و دانشگاه شریف" className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700 font-bold" />

            <div className="hidden items-center gap-3 rounded-xl bg-slate-800/80 px-3 py-1.5 border border-slate-700 sm:flex">
              <div className="flex items-center gap-1.5 text-[#FF5722] font-bold text-sm">
                <Flame className="size-4 fill-current" />
                <span>{streak} روز</span>
              </div>
              <div className="h-4 w-[1px] bg-slate-700" />
              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-sm">
                <Star className="size-4 fill-current" />
                <span>{xp} XP</span>
              </div>
            </div>

            <button 
              onClick={() => setPricingModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-[#FF5722] px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-orange-500/20 hover:opacity-90"
            >
              <Crown className="size-4" /> اشتراک ویژه
            </button>
          </div>
        </div>

        {/* Mobile Subheader Nav */}
        <div className="flex items-center justify-around border-t border-slate-800 bg-slate-900/90 px-2 py-2 md:hidden">
          <button 
            onClick={() => setActiveTab('academy')}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium ${activeTab === 'academy' ? 'text-[#FF5722]' : 'text-slate-400'}`}
          >
            <BookOpen className="size-5" /> آموزش
          </button>
          <button 
            onClick={() => setActiveTab('generator')}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium ${activeTab === 'generator' ? 'text-[#FF5722]' : 'text-slate-400'}`}
          >
            <Lightbulb className="size-5" /> سازنده بیزینس
          </button>
          <button 
            onClick={() => setActiveTab('mentor')}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium ${activeTab === 'mentor' ? 'text-[#FF5722]' : 'text-slate-400'}`}
          >
            <Bot className="size-5" /> مشاور AI
          </button>
          <button 
            onClick={() => setActiveTab('saved')}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium ${activeTab === 'saved' ? 'text-[#FF5722]' : 'text-slate-400'}`}
          >
            <Layers className="size-5" /> طرح‌ها
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        
        {/* TAB 1: ACADEMY COURSES */}
        {activeTab === 'academy' && !selectedCourse && (
          <div className="space-y-8 animate-fadeIn">
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-800 p-6 sm:p-10 shadow-2xl">
              <div className="absolute -left-10 -top-10 size-64 rounded-full bg-[#FF5722]/10 blur-3xl pointer-events-none" />
              <div className="grid gap-8 lg:grid-cols-2 items-center">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#FF5722]/20 px-3 py-1 text-xs font-bold text-[#FF5722]">
                    <Sparkles className="size-3.5" /> آکادمی هوش مصنوعی نوآر
                  </div>
                  <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                    با هوش مصنوعی، اولین کسب‌وکار دیجیتال خود را بسازید
                  </h2>
                  <p className="text-sm leading-7 text-slate-300">
                    بدون نیاز به دانش برنامه‌نویسی پیشرفته! دوره‌های تعاملی ما را بگذرانید، کوییز حل کنید، امتیاز بگیرید و پرامپت‌های درآمدزا یاد بگیرید.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <button 
                      onClick={() => setActiveTab('generator')}
                      className="flex items-center gap-2 rounded-xl bg-[#FF5722] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF5722]/30 hover:opacity-90"
                    >
                      <Rocket className="size-4" /> شروع ایده پردازی بیزینس
                    </button>
                    <button 
                      onClick={() => setSelectedCourse(courses[0])}
                      className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
                    >
                      <Play className="size-4 text-[#FF5722]" /> ادامه یادگیری
                    </button>
                  </div>
                </div>
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-700 shadow-xl">
                  <img 
                    src="/__l5e/assets-v1/98d8ffa5-5795-43d1-9483-36cf17ba7406/prototype-tech.jpg" 
                    alt="فناوری و هوش مصنوعی" 
                    className="h-full w-full object-cover transition-transform hover:scale-105 duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-5">
                    <div className="text-white">
                      <span className="text-xs text-[#FF5722] font-bold">محبوب‌ترین دوره</span>
                      <h4 className="font-bold text-lg">ساخت ربات تلگرام با ChatGPT</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Course List Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-black text-white">دوره‌های آموزشی هوش مصنوعی</h3>
                  <p className="text-xs text-slate-400 mt-1">مهارت‌های پول‌ساز دنیای جدید را گام به گام بیاموزید</p>
                </div>
                <span className="text-xs font-bold text-[#FF5722] bg-[#FF5722]/10 px-3 py-1.5 rounded-lg">
                  {courses.length} دوره فعال
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map(course => (
                  <div 
                    key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#FF5722] cursor-pointer"
                  >
                    <div className="relative aspect-video overflow-hidden bg-slate-800">
                      <img 
                        src={course.image} 
                        alt={course.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 start-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-[#FF5722] backdrop-blur-md">
                        {course.category}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-3 text-xs text-slate-400 mb-2">
                        <span className="flex items-center gap-1"><BookOpen className="size-3.5" /> {course.lessons.length} درس</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-amber-400 font-bold"><Star className="size-3.5 fill-current" /> +{course.xpReward} XP</span>
                      </div>
                      <h4 className="font-bold text-base text-white group-hover:text-[#FF5722] transition-colors leading-6">
                        {course.title}
                      </h4>
                      <p className="mt-2 text-xs leading-5 text-slate-400 line-clamp-2">
                        {course.description}
                      </p>
                      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
                        <span className="text-xs font-medium text-slate-400">{course.level}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5722]">
                          شروع یادگیری <ChevronLeft className="size-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SELECTED COURSE DETAIL & LESSON VIEWER */}
        {activeTab === 'academy' && selectedCourse && (
          <div className="space-y-6 animate-fadeIn">
            <button 
              onClick={() => { setSelectedCourse(null); setActiveLesson(null); }}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              <ArrowRight className="size-4" /> بازگشت به همه دوره‌ها
            </button>

            <div className="grid gap-8 lg:grid-cols-3">
              {/* Course Info & Lesson List */}
              <div className="lg:col-span-1 space-y-6">
                <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
                  <span className="text-xs font-bold text-[#FF5722]">{selectedCourse.category}</span>
                  <h2 className="text-xl font-bold text-white mt-1">{selectedCourse.title}</h2>
                  <p className="text-xs text-slate-300 mt-2 leading-6">{selectedCourse.description}</p>
                  
                  <div className="mt-6 space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">سرفصل‌های دوره</h3>
                    <div className="space-y-2">
                      {selectedCourse.lessons.map((lesson, idx) => {
                        const isCompleted = completedLessons.includes(lesson.id);
                        const isCurrent = activeLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => { setActiveLesson(lesson); setQuizSubmitted(false); setSelectedOption(null); }}
                            className={`flex w-full items-center justify-between rounded-xl p-3 text-start transition-all ${isCurrent ? 'bg-[#FF5722] text-white font-bold' : isCompleted ? 'bg-slate-800/80 text-slate-200 border border-emerald-500/30' : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800'}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`flex size-7 items-center justify-center rounded-lg text-xs font-bold ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                                {isCompleted ? <Check className="size-4" /> : idx + 1}
                              </span>
                              <span className="text-xs line-clamp-1">{lesson.title}</span>
                            </div>
                            <span className="text-[10px] opacity-80 shrink-0">{lesson.videoDuration}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Lesson Viewer & Quiz */}
              <div className="lg:col-span-2">
                {activeLesson ? (
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-xl space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div>
                        <span className="text-xs text-[#FF5722] font-bold">درس آموزشی</span>
                        <h3 className="text-xl font-bold text-white mt-1">{activeLesson.title}</h3>
                      </div>
                      <span className="text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-lg">{activeLesson.videoDuration}</span>
                    </div>

                    <div className="space-y-4">
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 text-sm leading-7 text-slate-300">
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                          <Sparkles className="size-4 text-[#FF5722]" /> خلاصه و نکات کلیدی
                        </h4>
                        {activeLesson.summary}
                      </div>

                      {/* Quiz Box */}
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                        <h4 className="font-bold text-white flex items-center gap-2">
                          <HelpCircle className="size-4 text-amber-400" /> کوییز ارزیابی یادگیری
                        </h4>
                        <p className="text-sm font-medium text-slate-200">{activeLesson.quiz.question}</p>

                        <div className="space-y-2">
                          {activeLesson.quiz.options.map((opt, optIdx) => {
                            let style = 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800';
                            if (selectedOption === optIdx) {
                              style = 'bg-slate-800 border-[#FF5722] text-white';
                            }
                            if (quizSubmitted) {
                              if (optIdx === activeLesson.quiz.correctIndex) {
                                style = 'bg-emerald-950/60 border-emerald-500 text-emerald-200';
                              } else if (selectedOption === optIdx) {
                                style = 'bg-rose-950/60 border-rose-500 text-rose-200';
                              }
                            }
                            return (
                              <button
                                key={optIdx}
                                disabled={quizSubmitted}
                                onClick={() => setSelectedOption(optIdx)}
                                className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-start text-xs font-medium transition-all ${style}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && optIdx === activeLesson.quiz.correctIndex && (
                                  <CheckCircle2 className="size-4 text-emerald-400" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {!quizSubmitted ? (
                          <button
                            disabled={selectedOption === null}
                            onClick={() => {
                              setQuizSubmitted(true);
                              if (selectedOption === activeLesson.quiz.correctIndex) {
                                handleCompleteLesson(activeLesson.id, selectedCourse.id);
                              }
                            }}
                            className="w-full rounded-xl bg-[#FF5722] py-3 text-xs font-bold text-white shadow-lg shadow-[#FF5722]/30 disabled:opacity-50"
                          >
                            ثبت پاسخ و دریافت XP
                          </button>
                        ) : (
                          <div className={`rounded-xl p-4 text-xs leading-6 ${selectedOption === activeLesson.quiz.correctIndex ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border border-rose-500/30 text-rose-300'}`}>
                            <p className="font-bold mb-1">
                              {selectedOption === activeLesson.quiz.correctIndex ? '🎉 پاسخ شما کاملا درست بود!' : '❌ پاسخ نادرست بود.'}
                            </p>
                            {activeLesson.quiz.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-96 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
                    <Play className="size-12 text-[#FF5722] mb-4 opacity-50" />
                    <h3 className="font-bold text-white text-lg">لطفا یک درس را از فهرست سمت راست انتخاب کنید</h3>
                    <p className="text-xs text-slate-400 mt-1">ویدیوها و کوییزهای تعاملی برای یادگیری سریع آماده‌اند.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BUSINESS PLAN GENERATOR */}
        {activeTab === 'generator' && (
          <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FF5722]/20 px-3.5 py-1 text-xs font-bold text-[#FF5722]">
                <Sparkles className="size-3.5" /> هوش مصنوعی مولد استارتاپ
              </div>
              <h2 className="text-3xl font-black text-white">سازنده هوشمند طرح کسب‌وکار</h2>
              <p className="text-sm text-slate-400 max-w-lg mx-auto">
                ایده، علاقه یا مهارت خود را بنویسید تا هوش مصنوعی نوآر نام، مدل درآمدی، مخاطبان و پرامپت اختصاصی ربات شما را بسازد.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">ایده یا علاقه شما (مثلا: ربات تلگرام فروش لباس، آژانس طراحی گرافیک با AI، پکیج آموزش زبان)</label>
                <div className="flex gap-3">
                  <input 
                    type="text"
                    value={bizPrompt}
                    onChange={(e) => setBizPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && generateBusinessPlan()}
                    placeholder="مثلا: ربات تلگرامی مشاوره تغذیه و رژیم غذایی..."
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#FF5722] focus:outline-none"
                  />
                  <button 
                    disabled={generatingBiz || !bizPrompt.trim()}
                    onClick={generateBusinessPlan}
                    className="flex items-center gap-2 rounded-xl bg-[#FF5722] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF5722]/30 hover:opacity-90 disabled:opacity-50 shrink-0"
                  >
                    {generatingBiz ? <RefreshCw className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                    <span>ساخت طرح بیزینس</span>
                  </button>
                </div>
              </div>

              {/* Sample Quick Suggestions */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs text-slate-400">پیشنهاد سریع:</span>
                {['ربات پشتیبانی اینستاگرام', 'فروشگاه فایل و پرامپت آماده', 'مشاور تحصیلی هوش مصنوعی'].map(sample => (
                  <button
                    key={sample}
                    onClick={() => setBizPrompt(sample)}
                    className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:border-[#FF5722] hover:text-white transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Generated Plan View */}
            {currentPlan && (
              <div className="rounded-2xl border border-[#FF5722]/40 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-bold text-[#FF5722]">طرح بیزینس خلق شده توسط هوش مصنوعی</span>
                    <h3 className="text-2xl font-black text-white mt-1">{currentPlan.businessName}</h3>
                  </div>
                  <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400">
                    درآمد تخمینی: {currentPlan.estimatedRevenue}
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                    <span className="text-xs text-slate-400">شعار برند (Tagline)</span>
                    <p className="font-bold text-white text-sm">{currentPlan.tagline}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                    <span className="text-xs text-slate-400">مخاطبان هدف</span>
                    <p className="font-bold text-white text-sm">{currentPlan.targetAudience}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                    <span className="text-xs text-slate-400">مدل درآمدی و قیمت‌گذاری</span>
                    <p className="font-bold text-white text-sm">{currentPlan.pricing} - {currentPlan.revenueModel}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                    <span className="text-xs text-slate-400">پرامپت هوشمند اولیه (System Prompt)</span>
                    <p className="font-mono text-xs text-[#FF5722] bg-slate-900 p-2 rounded border border-slate-800 mt-1">{currentPlan.aiPromptIdea}</p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button 
                    onClick={() => { setActiveTab('mentor'); setChatInput(`سلام نوآر! درباره طرح بیزینس "${currentPlan.businessName}" راهنمایی بیشتر می‌خواهم.`); }}
                    className="flex items-center gap-2 rounded-xl bg-[#FF5722] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <Bot className="size-4" /> مشاوره با نوآر درباره این ایده
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AI MENTOR CHATBOT */}
        {activeTab === 'mentor' && (
          <div className="mx-auto max-w-4xl space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6 shadow-xl">
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-[#FF5722] text-white shadow-lg shadow-[#FF5722]/30">
                  <Bot className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">مشاور اختصاصی هوش مصنوعی (نوآر)</h3>
                  <p className="text-xs text-slate-400">هر سوالی درباره پرامپت‌نویسی، بازاریابی یا ساخت ربات دارید بپرسید</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
                <span className="size-2 rounded-full bg-emerald-400 animate-pulse" /> آنلاین
              </span>
            </div>

            {/* Chat Messages Box */}
            <div className="flex h-[500px] flex-col rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6 shadow-xl overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-4 pe-2">
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-7 ${msg.sender === 'user' ? 'bg-[#FF5722] text-white rounded-es-2xl' : 'bg-slate-800 text-slate-200 rounded-ee-2xl border border-slate-700'}`}>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <span className={`block text-[10px] mt-1 ${msg.sender === 'user' ? 'text-orange-200 text-left' : 'text-slate-400 text-right'}`}>{msg.timestamp}</span>
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-2xl bg-slate-800 p-4 text-xs text-slate-400 border border-slate-700">
                      <RefreshCw className="size-4 animate-spin text-[#FF5722]" /> نوآر در حال نوشتن پاسخ است...
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="mt-4 flex gap-3 border-t border-slate-800 pt-4">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="سوال خود را بپرسید (مثلا: چطور اولین مشتریم را پیدا کنم؟)..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FF5722] focus:outline-none"
                />
                <button 
                  disabled={chatLoading || !chatInput.trim()}
                  onClick={handleSendChat}
                  className="flex items-center justify-center rounded-xl bg-[#FF5722] px-5 py-3 text-white shadow-lg shadow-[#FF5722]/30 hover:opacity-90 disabled:opacity-50"
                >
                  <Send className="size-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SAVED BUSINESS PLANS */}
        {activeTab === 'saved' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-white">طرح‌های کسب‌وکار ذخیره شده</h3>
                <p className="text-xs text-slate-400 mt-1">ایده‌هایی که تاکنون با هوش مصنوعی خلق کرده‌اید</p>
              </div>
              <button 
                onClick={() => setActiveTab('generator')}
                className="flex items-center gap-2 rounded-xl bg-[#FF5722] px-4 py-2.5 text-xs font-bold text-white"
              >
                <Sparkles className="size-4" /> ساخت طرح جدید
              </button>
            </div>

            {businessPlans.length === 0 ? (
              <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
                <Lightbulb className="size-12 text-slate-600 mb-4" />
                <h4 className="font-bold text-white text-base">هنوز هیچ طرحی ذخیره نکرده‌اید</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">به بخش سازنده بیزینس AI بروید و اولین ایده خود را بسازید.</p>
                <button 
                  onClick={() => setActiveTab('generator')}
                  className="mt-4 rounded-xl bg-[#FF5722] px-5 py-2.5 text-xs font-bold text-white"
                >
                  شروع ایده‌پردازی
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {businessPlans.map((plan, idx) => (
                  <div key={plan.id || idx} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-[#FF5722] font-bold bg-[#FF5722]/10 px-2.5 py-1 rounded-lg">طرح استارتاپی</span>
                        <span className="text-[10px] text-slate-400">{plan.estimatedRevenue}</span>
                      </div>
                      <h4 className="font-bold text-lg text-white">{plan.businessName}</h4>
                      <p className="text-xs text-slate-400 mt-1">{plan.tagline}</p>
                    </div>
                    <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
                      <span className="text-xs text-slate-400">مخاطب: {plan.targetAudience}</span>
                      <button 
                        onClick={() => { setCurrentPlan(plan); setActiveTab('generator'); }}
                        className="text-xs font-bold text-[#FF5722] hover:underline"
                      >
                        مشاهده جزئیات
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: PRICING */}
        {activeTab === 'pricing' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto py-4">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-bold text-amber-400">
                <Crown className="size-3.5" /> پلن‌های اشتراک ویژه نوآر
              </div>
              <h2 className="text-3xl font-black text-white">سرمایه‌گذاری روی آینده دیجیتال خود</h2>
              <p className="text-sm text-slate-400 max-w-lg mx-auto">
                با تهیه اشتراک پرو، به تمامی دوره‌های پیشرفته، نامحدود سازنده بیزینس AI و مشاوره تخصصی دسترسی پیدا کنید.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {/* Free Plan */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
                <div>
                  <span className="text-xs font-bold text-slate-400">رایگان</span>
                  <h3 className="text-xl font-bold text-white mt-1">شروع مسیر</h3>
                  <div className="mt-4 text-2xl font-black text-white">۰ <span className="text-xs text-slate-400 font-normal">تومان</span></div>
                  <ul className="mt-6 space-y-3 text-xs text-slate-300">
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> دسترسی به دوره‌های مقدماتی</li>
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> ۳ بار استفاده از سازنده بیزینس</li>
                    <li className="flex items-center gap-2 text-slate-500"><X className="size-4" /> مشاوره نامحدود با نوآر</li>
                  </ul>
                </div>
                <button 
                  onClick={() => setActiveTab('academy')} 
                  className="mt-8 w-full rounded-xl border border-slate-700 bg-slate-800 py-3 text-xs font-bold text-white hover:bg-slate-700"
                >
                  پلن فعلی شما
                </button>
              </div>

              {/* Pro Plan */}
              <div className="relative flex flex-col justify-between rounded-2xl border border-[#FF5722] bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl scale-105">
                <div className="absolute -top-3 start-1/2 -translate-x-1/2 rounded-full bg-[#FF5722] px-3 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                  محبوب‌ترین
                </div>
                <div>
                  <span className="text-xs font-bold text-[#FF5722]">حرفه‌ای (PRO)</span>
                  <h3 className="text-xl font-bold text-white mt-1">سازنده استارتاپ</h3>
                  <div className="mt-4 text-2xl font-black text-white">۱۹۹,۰۰۰ <span className="text-xs text-slate-400 font-normal">تومان / ماه</span></div>
                  <ul className="mt-6 space-y-3 text-xs text-slate-300">
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> دسترسی کامل به همه دوره‌ها</li>
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> استفاده نامحدود از سازنده بیزینس AI</li>
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> مشاور اختصاصی نوآر ۲۴ ساعته</li>
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> گواهینامه معتبر پایان دوره</li>
                  </ul>
                </div>
                <button 
                  onClick={() => { showToast('اشتراک شما با موفقیت فعال شد!'); setPricingModalOpen(false); }}
                  className="mt-8 w-full rounded-xl bg-[#FF5722] py-3 text-xs font-bold text-white shadow-lg shadow-[#FF5722]/30 hover:opacity-90"
                >
                  خرید اشتراک حرفه‌ای
                </button>
              </div>

              {/* Enterprise Plan */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
                <div>
                  <span className="text-xs font-bold text-amber-400">ویژه مدارس و تیم‌ها</span>
                  <h3 className="text-xl font-bold text-white mt-1">تیم آکادمی</h3>
                  <div className="mt-4 text-2xl font-black text-white">۴۹۹,۰۰۰ <span className="text-xs text-slate-400 font-normal">تومان / ماه</span></div>
                  <ul className="mt-6 space-y-3 text-xs text-slate-300">
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> پنل گروهی تا ۱۰ نفر</li>
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> پشتیبانی اختصاصی و مربی‌گری</li>
                    <li className="flex items-center gap-2"><Check className="size-4 text-emerald-400" /> امکان صادرات طرح‌ها به PDF</li>
                  </ul>
                </div>
                <button 
                  onClick={() => { showToast('درخواست شما ثبت شد. کارشناسان ما تماس می‌گیرند.'); }}
                  className="mt-8 w-full rounded-xl border border-slate-700 bg-slate-800 py-3 text-xs font-bold text-white hover:bg-slate-700"
                >
                  تماس با فروش
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Pricing Modal */}
      {pricingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6">
            <button 
              onClick={() => setPricingModalOpen(false)}
              className="absolute top-4 start-4 flex size-9 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="size-5" />
            </button>

            <div className="text-center space-y-2">
              <span className="text-xs font-bold text-[#FF5722]">ارتقای حساب کاربری</span>
              <h3 className="text-2xl font-black text-white">باز کردن تمام امکانات هوش مصنوعی</h3>
              <p className="text-xs text-slate-400">با پلن پرو، بدون محدودیت ایده بسازید و کسب‌وکار خود را راه بیندازید.</p>
            </div>

            <div className="rounded-2xl border border-[#FF5722] bg-gradient-to-br from-slate-900 to-slate-950 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-base">اشتراک ماهانه پرو</h4>
                  <p className="text-xs text-slate-400">دسترسی کامل + مشاور نامحدود نوآر</p>
                </div>
                <div className="text-xl font-black text-white">۱۹۹,۰۰۰ <span className="text-xs font-normal text-slate-400">تومان</span></div>
              </div>

              <button 
                onClick={() => { showToast('اشتراک پرو با موفقیت فعال شد! 🎉'); setPricingModalOpen(false); }}
                className="w-full rounded-xl bg-[#FF5722] py-3.5 text-xs font-bold text-white shadow-lg shadow-[#FF5722]/30 hover:opacity-90"
              >
                پرداخت و فعال‌سازی فوری
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-800 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© تمامی حقوق برای آکادمی هوش مصنوعی نوآر محفوظ است.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveTab('academy')} className="hover:text-slate-300">آموزش</button>
            <button onClick={() => setActiveTab('generator')} className="hover:text-slate-300">سازنده بیزینس</button>
            <button onClick={() => setActiveTab('mentor')} className="hover:text-slate-300">مشاور AI</button>
            <button onClick={() => setActiveTab('pricing')} className="hover:text-slate-300">تعرفه‌ها</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
