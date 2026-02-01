import { useState, useEffect } from 'react'
import { Video, Save, Loader2, CheckCircle, AlertCircle, Play } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function VideoManager() {
    const [videoUrl, setVideoUrl] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        fetchVideoUrl()
    }, [])

    const fetchVideoUrl = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('settings')
                .select('value')
                .eq('key', 'video_url')
                .single()

            if (data && !error) {
                setVideoUrl(data.value || '')
            }
        } catch (err) {
            // If setting doesn't exist, that's okay
            console.log('No video URL set yet')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            // Check if setting exists
            const { data: existing } = await supabase
                .from('settings')
                .select('id')
                .eq('key', 'video_url')
                .single()

            if (existing) {
                // Update existing
                const { error } = await supabase
                    .from('settings')
                    .update({ value: videoUrl, updated_at: new Date().toISOString() })
                    .eq('key', 'video_url')

                if (error) throw error
            } else {
                // Insert new
                const { error } = await supabase
                    .from('settings')
                    .insert({ key: 'video_url', value: videoUrl })

                if (error) throw error
            }

            setSuccess('تم حفظ رابط الفيديو بنجاح')
            setTimeout(() => setSuccess(''), 3000)

        } catch (err) {
            console.error('Error saving video URL:', err)
            setError('حدث خطأ أثناء الحفظ')
        } finally {
            setSaving(false)
        }
    }

    // Extract YouTube video ID from URL
    const getYouTubeId = (url) => {
        if (!url) return null
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
        const match = url.match(regExp)
        return match && match[2].length === 11 ? match[2] : null
    }

    const videoId = getYouTubeId(videoUrl)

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
                    إدارة الفيديو
                </h1>
                <p className="text-gray-400">
                    قم بتحديث رابط فيديو YouTube الذي يظهر في الصفحة الرئيسية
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

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Input Section */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center">
                            <Video className="w-5 h-5 text-[#D4AF37]" />
                        </div>
                        <h2 className="text-lg font-semibold text-white">رابط الفيديو</h2>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                رابط YouTube
                            </label>
                            <input
                                type="url"
                                value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=..."
                                className="form-input"
                                dir="ltr"
                                style={{ textAlign: 'left' }}
                            />
                            <p className="text-gray-500 text-sm mt-2">
                                يمكنك استخدام رابط YouTube العادي أو رابط المشاركة القصير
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
                                    حفظ التغييرات
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Preview Section */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center">
                            <Play className="w-5 h-5 text-[#D4AF37]" />
                        </div>
                        <h2 className="text-lg font-semibold text-white">معاينة الفيديو</h2>
                    </div>

                    <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50">
                        {videoId ? (
                            <iframe
                                src={`https://www.youtube.com/embed/${videoId}`}
                                title="Video Preview"
                                className="absolute inset-0 w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                    <Video className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                                    <p className="text-gray-500">
                                        {videoUrl ? 'رابط غير صالح' : 'أدخل رابط الفيديو للمعاينة'}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {videoId && (
                        <p className="text-gray-500 text-sm mt-4 text-center">
                            معرف الفيديو: <span className="text-[#D4AF37]" dir="ltr">{videoId}</span>
                        </p>
                    )}
                </div>
            </div>

            {/* Info Box */}
            <div className="mt-6 p-4 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/20">
                <h3 className="text-[#D4AF37] font-semibold mb-2">📝 ملاحظات</h3>
                <ul className="text-gray-400 text-sm space-y-1 list-disc list-inside">
                    <li>الفيديو سيظهر في القسم الرئيسي من الصفحة الأمامية</li>
                    <li>يدعم النظام روابط YouTube العادية وروابط المشاركة</li>
                    <li>تأكد من أن الفيديو قابل للتضمين (غير محظور)</li>
                </ul>
            </div>
        </div>
    )
}
