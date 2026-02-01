import { useState } from 'react'
import { User, Phone, Mail, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function LeadForm({ quizData, onSuccess }) {
    const [formData, setFormData] = useState({
        name: '',
        whatsapp: '',
        email: ''
    })
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)

    const validate = () => {
        const newErrors = {}

        if (!formData.name.trim()) {
            newErrors.name = 'الاسم مطلوب'
        } else if (formData.name.trim().length < 3) {
            newErrors.name = 'الاسم يجب أن يكون 3 أحرف على الأقل'
        }

        if (!formData.whatsapp.trim()) {
            newErrors.whatsapp = 'رقم الواتساب مطلوب'
        } else if (!/^[\d+\s-]{10,}$/.test(formData.whatsapp.trim())) {
            newErrors.whatsapp = 'رقم الواتساب غير صحيح'
        }

        if (!formData.email.trim()) {
            newErrors.email = 'البريد الإلكتروني مطلوب'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = 'البريد الإلكتروني غير صحيح'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        // Clear error on change
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!validate()) return

        setLoading(true)
        try {
            const { error } = await supabase
                .from('submissions')
                .insert({
                    name: formData.name.trim(),
                    whatsapp: formData.whatsapp.trim(),
                    email: formData.email.trim().toLowerCase(),
                    answers: quizData.answers,
                    total_score: quizData.totalScore
                })

            if (error) throw error

            onSuccess()
        } catch (err) {
            console.error('Error submitting form:', err)
            setErrors({ submit: 'حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى.' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="py-20">
            <div className="container mx-auto px-4">
                <div className="max-w-xl mx-auto">
                    {/* Section Header */}
                    <div className="text-center mb-10">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            <span className="gold-text">سجّل الآن</span>
                        </h2>
                        <p className="text-gray-400">
                            أدخل بياناتك للتسجيل في الورشة
                        </p>
                    </div>

                    {/* Form Card */}
                    <div className="glass-card p-8 md:p-10 animate-fade-in">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Name Field */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    الاسم الكامل
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="أدخل اسمك الكامل"
                                        className={`form-input pr-12 ${errors.name ? 'border-red-500' : ''}`}
                                    />
                                    <User className="absolute top-1/2 -translate-y-1/2 right-4 w-5 h-5 text-gray-500" />
                                </div>
                                {errors.name && (
                                    <p className="text-red-400 text-sm mt-2">{errors.name}</p>
                                )}
                            </div>

                            {/* WhatsApp Field */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    رقم الواتساب
                                </label>
                                <div className="relative">
                                    <input
                                        type="tel"
                                        name="whatsapp"
                                        value={formData.whatsapp}
                                        onChange={handleChange}
                                        placeholder="+20 10X XXX XXXX"
                                        className={`form-input pr-12 ${errors.whatsapp ? 'border-red-500' : ''}`}
                                        dir="ltr"
                                        style={{ textAlign: 'left' }}
                                    />
                                    <Phone className="absolute top-1/2 -translate-y-1/2 right-4 w-5 h-5 text-gray-500" />
                                </div>
                                {errors.whatsapp && (
                                    <p className="text-red-400 text-sm mt-2">{errors.whatsapp}</p>
                                )}
                            </div>

                            {/* Email Field */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    البريد الإلكتروني
                                </label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="example@email.com"
                                        className={`form-input pr-12 ${errors.email ? 'border-red-500' : ''}`}
                                        dir="ltr"
                                        style={{ textAlign: 'left' }}
                                    />
                                    <Mail className="absolute top-1/2 -translate-y-1/2 right-4 w-5 h-5 text-gray-500" />
                                </div>
                                {errors.email && (
                                    <p className="text-red-400 text-sm mt-2">{errors.email}</p>
                                )}
                            </div>

                            {/* Submit Error */}
                            {errors.submit && (
                                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-center">
                                    {errors.submit}
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="gold-button w-full text-lg flex items-center justify-center gap-3"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        جاري الإرسال...
                                    </>
                                ) : (
                                    'تسجيل في الورشة'
                                )}
                            </button>
                        </form>

                        {/* Privacy Note */}
                        <p className="text-center text-gray-500 text-sm mt-6">
                            بياناتك في أمان تام ولن نشاركها مع أي طرف ثالث
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
