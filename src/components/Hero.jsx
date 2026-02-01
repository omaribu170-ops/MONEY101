import { useState, useEffect } from 'react'
import { Play } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Hero() {
    const [videoUrl, setVideoUrl] = useState('')
    const [isPlaying, setIsPlaying] = useState(false)

    useEffect(() => {
        fetchVideoUrl()
    }, [])

    const fetchVideoUrl = async () => {
        try {
            const { data, error } = await supabase
                .from('settings')
                .select('value')
                .eq('key', 'video_url')
                .single()

            if (data && !error) {
                setVideoUrl(data.value)
            }
        } catch (err) {
            console.error('Error fetching video URL:', err)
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

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a0a]" />

            {/* Gold Particles Effect */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[#D4AF37] rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FFD700] rounded-full blur-[150px] opacity-20" />
            </div>

            <div className="relative z-10 container mx-auto px-4 py-12 md:py-20">
                <div className="text-center mb-12 animate-fade-in">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 mb-6">
                        <span className="w-2 h-2 bg-[#D4AF37] rounded-full animate-pulse" />
                        <span className="text-[#D4AF37] text-sm font-medium">ورشة عمل حصرية</span>
                    </div>

                    {/* Title */}
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
                        <span className="gold-text">MONEY 101</span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-xl md:text-2xl text-gray-300 mb-4 max-w-3xl mx-auto">
                        أساسيات إدارة المال والثروة
                    </p>
                    <p className="text-gray-400 max-w-2xl mx-auto mb-8">
                        اكتشف أسرار بناء الثروة وإدارة أموالك بذكاء من خلال ورشة عمل تفاعلية مصممة خصيصاً لتحويل علاقتك بالمال
                    </p>
                </div>

                {/* Video Player */}
                <div className="max-w-4xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <div className="relative rounded-2xl overflow-hidden glass-card p-2 animate-pulse-gold">
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50">
                            {videoId ? (
                                isPlaying ? (
                                    <iframe
                                        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                                        title="MONEY 101 Workshop Video"
                                        className="absolute inset-0 w-full h-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <div
                                        className="absolute inset-0 cursor-pointer group"
                                        onClick={() => setIsPlaying(true)}
                                    >
                                        {/* Video Thumbnail */}
                                        <img
                                            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                                            alt="Video Thumbnail"
                                            className="absolute inset-0 w-full h-full object-cover"
                                        />
                                        {/* Overlay */}
                                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-all duration-300" />
                                        {/* Play Button */}
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-[#D4AF37] flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-[#D4AF37]/30">
                                                <Play className="w-8 h-8 md:w-10 md:h-10 text-black mr-[-4px]" fill="currentColor" />
                                            </div>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="w-20 h-20 rounded-full bg-[#D4AF37]/20 flex items-center justify-center mx-auto mb-4">
                                            <Play className="w-10 h-10 text-[#D4AF37]" />
                                        </div>
                                        <p className="text-gray-400">الفيديو سيظهر هنا قريباً</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="flex justify-center mt-12 animate-bounce">
                    <div className="w-6 h-10 rounded-full border-2 border-[#D4AF37]/50 flex justify-center pt-2">
                        <div className="w-1.5 h-3 bg-[#D4AF37] rounded-full" />
                    </div>
                </div>
            </div>
        </section>
    )
}
