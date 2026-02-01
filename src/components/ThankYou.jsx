import { CheckCircle, Sparkles } from 'lucide-react'

export default function ThankYou() {
    return (
        <section className="min-h-screen flex items-center justify-center py-20">
            <div className="container mx-auto px-4">
                <div className="max-w-2xl mx-auto text-center">
                    {/* Success Icon */}
                    <div className="mb-8 animate-fade-in">
                        <div className="relative inline-flex">
                            <div className="w-24 h-24 rounded-full bg-[#D4AF37]/20 flex items-center justify-center animate-pulse-gold">
                                <CheckCircle className="w-12 h-12 text-[#D4AF37]" />
                            </div>
                            <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-[#FFD700] animate-bounce" />
                            <Sparkles className="absolute -bottom-1 -left-3 w-6 h-6 text-[#D4AF37] animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                    </div>

                    {/* Thank You Message */}
                    <div className="glass-card p-10 md:p-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                        <h1 className="text-3xl md:text-5xl font-bold mb-6">
                            <span className="gold-text">شكراً لتسجيلك!</span>
                        </h1>

                        <p className="text-xl md:text-2xl text-gray-300 mb-4">
                            تم استلام طلبك بنجاح
                        </p>

                        <p className="text-gray-400 max-w-lg mx-auto mb-8 leading-relaxed">
                            سنتواصل معك قريباً عبر الواتساب لتأكيد حجزك في ورشة
                            <span className="text-[#D4AF37] font-semibold"> MONEY 101</span>
                        </p>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-10">
                            <div className="flex-1 h-px bg-gradient-to-l from-[#D4AF37]/50 to-transparent" />
                            <div className="w-2 h-2 bg-[#D4AF37] rounded-full" />
                            <div className="flex-1 h-px bg-gradient-to-r from-[#D4AF37]/50 to-transparent" />
                        </div>

                        {/* Next Steps */}
                        <div className="text-right space-y-4 max-w-md mx-auto">
                            <h3 className="text-lg font-semibold text-white mb-4 text-center">
                                الخطوات القادمة
                            </h3>

                            <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5">
                                <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[#D4AF37] font-bold">1</span>
                                </div>
                                <p className="text-gray-300">تأكد من حفظ رقمنا على هاتفك</p>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5">
                                <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[#D4AF37] font-bold">2</span>
                                </div>
                                <p className="text-gray-300">انتظر رسالة التأكيد خلال 24 ساعة</p>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5">
                                <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[#D4AF37] font-bold">3</span>
                                </div>
                                <p className="text-gray-300">جهّز نفسك لرحلة تغيير حقيقية!</p>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="mt-8 text-gray-500 text-sm animate-fade-in" style={{ animationDelay: '0.4s' }}>
                        إذا لم تتلقَ رسالة خلال 24 ساعة، يرجى التواصل معنا مباشرة
                    </p>
                </div>
            </div>
        </section>
    )
}
