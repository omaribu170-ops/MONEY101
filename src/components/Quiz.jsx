import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Quiz({ onComplete }) {
    const [questions, setQuestions] = useState([])
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [answers, setAnswers] = useState({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchQuestions()
    }, [])

    const fetchQuestions = async () => {
        try {
            setLoading(true)
            const { data: questionsData, error: questionsError } = await supabase
                .from('questions')
                .select('*')
                .eq('is_active', true)
                .order('order_index', { ascending: true })

            if (questionsError) throw questionsError

            // Fetch options for each question
            const questionsWithOptions = await Promise.all(
                questionsData.map(async (question) => {
                    const { data: optionsData, error: optionsError } = await supabase
                        .from('options')
                        .select('*')
                        .eq('question_id', question.id)
                        .order('order_index', { ascending: true })

                    if (optionsError) throw optionsError
                    return { ...question, options: optionsData || [] }
                })
            )

            setQuestions(questionsWithOptions)
        } catch (err) {
            console.error('Error fetching questions:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleOptionSelect = (questionId, option) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: option
        }))
    }

    const handleNext = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(prev => prev + 1)
        } else {
            // Calculate total score
            const answersArray = Object.entries(answers).map(([questionId, option]) => ({
                question_id: questionId,
                option_id: option.id,
                points: option.points
            }))

            const totalScore = answersArray.reduce((sum, answer) => sum + answer.points, 0)

            onComplete({ answers: answersArray, totalScore })
        }
    }

    const handlePrev = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(prev => prev - 1)
        }
    }

    const progress = questions.length > 0
        ? ((currentQuestion + 1) / questions.length) * 100
        : 0

    const currentQ = questions[currentQuestion]
    const isCurrentAnswered = currentQ && answers[currentQ.id]
    const isLastQuestion = currentQuestion === questions.length - 1

    if (loading) {
        return (
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="flex justify-center items-center min-h-[400px]">
                        <div className="spinner" />
                    </div>
                </div>
            </section>
        )
    }

    if (questions.length === 0) {
        return (
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="glass-card p-12 text-center max-w-2xl mx-auto">
                        <p className="text-gray-400 text-lg">لا توجد أسئلة متاحة حالياً</p>
                    </div>
                </div>
            </section>
        )
    }

    return (
        <section id="quiz" className="py-20">
            <div className="container mx-auto px-4">
                <div className="max-w-3xl mx-auto">
                    {/* Section Header */}
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            <span className="gold-text">اختبار قصير</span>
                        </h2>
                        <p className="text-gray-400">
                            أجب على الأسئلة التالية لمعرفة مستواك الحالي في إدارة المال
                        </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-400">
                                السؤال {currentQuestion + 1} من {questions.length}
                            </span>
                            <span className="text-sm text-[#D4AF37]">
                                {Math.round(progress)}%
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-bar-fill"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Question Card */}
                    <div className="glass-card p-8 md:p-12 animate-fade-in" key={currentQ.id}>
                        {/* Question Text */}
                        <h3 className="text-xl md:text-2xl font-semibold mb-8 text-white leading-relaxed">
                            {currentQ.text}
                        </h3>

                        {/* Options */}
                        <div className="space-y-4 mb-10">
                            {currentQ.options.map((option, index) => (
                                <button
                                    key={option.id}
                                    onClick={() => handleOptionSelect(currentQ.id, option)}
                                    className={`quiz-option w-full flex items-center gap-4 ${answers[currentQ.id]?.id === option.id ? 'selected' : ''
                                        }`}
                                >
                                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${answers[currentQ.id]?.id === option.id
                                            ? 'border-[#D4AF37] bg-[#D4AF37]'
                                            : 'border-gray-600'
                                        }`}>
                                        {answers[currentQ.id]?.id === option.id && (
                                            <CheckCircle2 className="w-5 h-5 text-black" />
                                        )}
                                    </div>
                                    <span className="text-lg">{option.text}</span>
                                </button>
                            ))}
                        </div>

                        {/* Navigation */}
                        <div className="flex justify-between items-center gap-4">
                            <button
                                onClick={handlePrev}
                                disabled={currentQuestion === 0}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all ${currentQuestion === 0
                                        ? 'text-gray-600 cursor-not-allowed'
                                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <ChevronRight className="w-5 h-5" />
                                السابق
                            </button>

                            <button
                                onClick={handleNext}
                                disabled={!isCurrentAnswered}
                                className="gold-button flex items-center gap-2"
                            >
                                {isLastQuestion ? 'إنهاء' : 'التالي'}
                                {!isLastQuestion && <ChevronLeft className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Question Indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                        {questions.map((q, index) => (
                            <div
                                key={q.id}
                                className={`w-3 h-3 rounded-full transition-all ${index === currentQuestion
                                        ? 'bg-[#D4AF37] scale-125'
                                        : answers[q.id]
                                            ? 'bg-[#D4AF37]/50'
                                            : 'bg-gray-700'
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
