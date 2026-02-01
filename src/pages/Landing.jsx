import { useState } from 'react'
import Hero from '../components/Hero'
import Quiz from '../components/Quiz'
import LeadForm from '../components/LeadForm'
import ThankYou from '../components/ThankYou'

export default function Landing() {
    const [step, setStep] = useState('hero') // hero, quiz, form, thankyou
    const [quizData, setQuizData] = useState(null)

    const handleStartQuiz = () => {
        setStep('quiz')
    }

    const handleQuizComplete = (data) => {
        setQuizData(data)
        setStep('form')
    }

    const handleFormSuccess = () => {
        setStep('thankyou')
    }

    return (
        <main className="min-h-screen">
            {step === 'hero' && (
                <>
                    <Hero />

                    {/* CTA Section */}
                    <section className="py-20 -mt-10">
                        <div className="container mx-auto px-4 text-center">
                            <div className="glass-card inline-block p-8 md:p-12 max-w-2xl">
                                <h2 className="text-2xl md:text-3xl font-bold mb-4">
                                    هل أنت مستعد لتغيير علاقتك بالمال؟
                                </h2>
                                <p className="text-gray-400 mb-8">
                                    ابدأ الآن باختبار قصير لتحديد مستواك الحالي
                                </p>
                                <button
                                    onClick={handleStartQuiz}
                                    className="gold-button text-lg px-12 py-4"
                                >
                                    ابدأ الاختبار
                                </button>
                            </div>
                        </div>
                    </section>
                </>
            )}

            {step === 'quiz' && (
                <Quiz onComplete={handleQuizComplete} />
            )}

            {step === 'form' && (
                <LeadForm quizData={quizData} onSuccess={handleFormSuccess} />
            )}

            {step === 'thankyou' && (
                <ThankYou />
            )}

            {/* Footer */}
            <footer className="py-8 border-t border-white/10">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-gray-500 text-sm">
                        © {new Date().getFullYear()} MONEY 101. جميع الحقوق محفوظة.
                    </p>
                </div>
            </footer>
        </main>
    )
}
