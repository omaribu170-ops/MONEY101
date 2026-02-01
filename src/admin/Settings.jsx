import { useState, useEffect } from 'react'
import { Settings as SettingsIcon, Save, Loader2, CheckCircle, AlertCircle, Trophy } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Settings() {
    const [passingScore, setPassingScore] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('settings')
                .select('value')
                .eq('key', 'passing_score')
                .single()

            if (data && !error) {
                setPassingScore(data.value || '')
            }
        } catch (err) {
            console.log('No passing score set yet')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!passingScore || isNaN(parseInt(passingScore))) {
            setError('يرجى إدخال رقم صحيح')
            return
        }

        setSaving(true)
        setError('')
        setSuccess('')

        try {
            // Check if setting exists
            const { data: existing } = await supabase
                .from('settings')
                .select('id')
                .eq('key', 'passing_score')
                .single()

            if (existing) {
                const { error } = await supabase
                    .from('settings')
                    .update({ value: passingScore, updated_at: new Date().toISOString() })
                    .eq('key', 'passing_score')

                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('settings')
                    .insert({ key: 'passing_score', value: passingScore })

                if (error) throw error
            }

            setSuccess('تم حفظ الإعدادات بنجاح')
            setTimeout(() => setSuccess(''), 3000)

        } catch (err) {
            console.error('Error saving settings:', err)
            setError('حدث خطأ أثناء الحفظ')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
            </div>
        )
    }

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                    الإعدادات
                </h1>
                <p className="text-gray-400">
                    إعدادات التطبيق والنظام
                </p>
            </div>

            {/* Messages */}
            {error && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 mb-6">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p>{error}</p>
                    <button onClick={() => setError('')} className="mr-auto">✕</button>
                </div>
            )}

            {success && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 mb-6">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    <p>{success}</p>
                </div>
            )}

            <div className="max-w-2xl">
                {/* Passing Score Card */}
                <div className="glass-card p-6 mb-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center">
                            <Trophy className="w-5 h-5 text-[#D4AF37]" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">درجة النجاح</h2>
                            <p className="text-gray-400 text-sm">الحد الأدنى للنقاط المطلوبة</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                الدرجة المطلوبة للنجاح
                            </label>
                            <div className="flex gap-4">
                                <input
                                    type="number"
                                    value={passingScore}
                                    onChange={(e) => setPassingScore(e.target.value)}
                                    placeholder="مثال: 70"
                                    className="form-input flex-1"
                                    min="0"
                                />
                                <span className="px-4 py-3 bg-white/5 rounded-xl text-gray-400 flex items-center">
                                    نقطة
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm mt-2">
                                هذه الدرجة لا تظهر للمستخدمين - للاستخدام الداخلي فقط
                            </p>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="gold-button w-full flex items-center justify-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    جاري الحفظ...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    حفظ الإعدادات
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Info Card */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <SettingsIcon className="w-5 h-5 text-blue-400" />
                        </div>
                        <h2 className="text-lg font-semibold text-white">معلومات النظام</h2>
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between py-3 border-b border-white/10">
                            <span className="text-gray-400">إصدار التطبيق</span>
                            <span className="text-white">1.0.0</span>
                        </div>
                        <div className="flex justify-between py-3 border-b border-white/10">
                            <span className="text-gray-400">التقنيات المستخدمة</span>
                            <span className="text-white">React + Supabase</span>
                        </div>
                        <div className="flex justify-between py-3">
                            <span className="text-gray-400">اللغة</span>
                            <span className="text-white">العربية (مصر)</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
