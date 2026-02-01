import { useState, useEffect } from 'react'
import {
    Plus,
    Edit2,
    Trash2,
    Save,
    X,
    ChevronUp,
    ChevronDown,
    Loader2,
    AlertCircle
} from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function QuizManager() {
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [editingQuestion, setEditingQuestion] = useState(null)
    const [formData, setFormData] = useState({
        text: '',
        options: [{ text: '', points: 0 }]
    })

    useEffect(() => {
        fetchQuestions()
    }, [])

    const fetchQuestions = async () => {
        try {
            setLoading(true)

            const { data: questionsData, error: questionsError } = await supabase
                .from('questions')
                .select('*')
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
            setError('حدث خطأ أثناء تحميل الأسئلة')
        } finally {
            setLoading(false)
        }
    }

    const openAddModal = () => {
        setEditingQuestion(null)
        setFormData({
            text: '',
            options: [{ text: '', points: 0 }]
        })
        setShowModal(true)
    }

    const openEditModal = (question) => {
        setEditingQuestion(question)
        setFormData({
            text: question.text,
            options: question.options.map(o => ({
                id: o.id,
                text: o.text,
                points: o.points
            }))
        })
        setShowModal(true)
    }

    const addOption = () => {
        setFormData(prev => ({
            ...prev,
            options: [...prev.options, { text: '', points: 0 }]
        }))
    }

    const removeOption = (index) => {
        if (formData.options.length <= 1) return
        setFormData(prev => ({
            ...prev,
            options: prev.options.filter((_, i) => i !== index)
        }))
    }

    const updateOption = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            options: prev.options.map((opt, i) =>
                i === index ? { ...opt, [field]: field === 'points' ? parseInt(value) || 0 : value } : opt
            )
        }))
    }

    const handleSave = async () => {
        if (!formData.text.trim()) {
            setError('يرجى إدخال نص السؤال')
            return
        }

        if (formData.options.some(o => !o.text.trim())) {
            setError('يرجى ملء جميع الخيارات')
            return
        }

        setSaving(true)
        setError('')

        try {
            if (editingQuestion) {
                // Update existing question
                const { error: updateError } = await supabase
                    .from('questions')
                    .update({ text: formData.text })
                    .eq('id', editingQuestion.id)

                if (updateError) throw updateError

                // Delete old options and insert new ones
                await supabase
                    .from('options')
                    .delete()
                    .eq('question_id', editingQuestion.id)

                const optionsToInsert = formData.options.map((opt, index) => ({
                    question_id: editingQuestion.id,
                    text: opt.text,
                    points: opt.points,
                    order_index: index
                }))

                const { error: optionsError } = await supabase
                    .from('options')
                    .insert(optionsToInsert)

                if (optionsError) throw optionsError

            } else {
                // Create new question
                const { data: newQuestion, error: insertError } = await supabase
                    .from('questions')
                    .insert({
                        text: formData.text,
                        order_index: questions.length,
                        is_active: true
                    })
                    .select()
                    .single()

                if (insertError) throw insertError

                // Insert options
                const optionsToInsert = formData.options.map((opt, index) => ({
                    question_id: newQuestion.id,
                    text: opt.text,
                    points: opt.points,
                    order_index: index
                }))

                const { error: optionsError } = await supabase
                    .from('options')
                    .insert(optionsToInsert)

                if (optionsError) throw optionsError
            }

            setShowModal(false)
            setSuccess(editingQuestion ? 'تم تحديث السؤال بنجاح' : 'تم إضافة السؤال بنجاح')
            setTimeout(() => setSuccess(''), 3000)
            await fetchQuestions()

        } catch (err) {
            console.error('Error saving question:', err)
            setError('حدث خطأ أثناء الحفظ')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (questionId) => {
        if (!confirm('هل أنت متأكد من حذف هذا السؤال؟')) return

        try {
            // Delete options first (foreign key constraint)
            await supabase
                .from('options')
                .delete()
                .eq('question_id', questionId)

            const { error } = await supabase
                .from('questions')
                .delete()
                .eq('id', questionId)

            if (error) throw error

            setSuccess('تم حذف السؤال بنجاح')
            setTimeout(() => setSuccess(''), 3000)
            await fetchQuestions()

        } catch (err) {
            console.error('Error deleting question:', err)
            setError('حدث خطأ أثناء الحذف')
        }
    }

    const toggleActive = async (question) => {
        try {
            const { error } = await supabase
                .from('questions')
                .update({ is_active: !question.is_active })
                .eq('id', question.id)

            if (error) throw error
            await fetchQuestions()

        } catch (err) {
            console.error('Error toggling question:', err)
        }
    }

    const moveQuestion = async (index, direction) => {
        const newIndex = direction === 'up' ? index - 1 : index + 1
        if (newIndex < 0 || newIndex >= questions.length) return

        try {
            const current = questions[index]
            const target = questions[newIndex]

            await supabase
                .from('questions')
                .update({ order_index: newIndex })
                .eq('id', current.id)

            await supabase
                .from('questions')
                .update({ order_index: index })
                .eq('id', target.id)

            await fetchQuestions()

        } catch (err) {
            console.error('Error moving question:', err)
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
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                        إدارة الأسئلة
                    </h1>
                    <p className="text-gray-400">
                        إجمالي الأسئلة: {questions.length}
                    </p>
                </div>
                <button onClick={openAddModal} className="gold-button flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    إضافة سؤال
                </button>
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
                    <p>{success}</p>
                </div>
            )}

            {/* Questions List */}
            <div className="space-y-4">
                {questions.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <p className="text-gray-400 mb-4">لا توجد أسئلة بعد</p>
                        <button onClick={openAddModal} className="gold-button">
                            إضافة أول سؤال
                        </button>
                    </div>
                ) : (
                    questions.map((question, index) => (
                        <div
                            key={question.id}
                            className={`glass-card p-6 ${!question.is_active ? 'opacity-50' : ''}`}
                        >
                            <div className="flex flex-col sm:flex-row justify-between gap-4">
                                {/* Question Info */}
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <span className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37] font-bold text-sm">
                                            {index + 1}
                                        </span>
                                        <h3 className="text-lg font-semibold text-white">
                                            {question.text}
                                        </h3>
                                    </div>

                                    {/* Options Preview */}
                                    <div className="flex flex-wrap gap-2 mr-11">
                                        {question.options.map((opt) => (
                                            <span
                                                key={opt.id}
                                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 text-sm"
                                            >
                                                <span className="text-gray-300">{opt.text}</span>
                                                <span className="text-[#D4AF37] font-semibold">{opt.points} نقطة</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                    {/* Move Buttons */}
                                    <div className="flex flex-col gap-1">
                                        <button
                                            onClick={() => moveQuestion(index, 'up')}
                                            disabled={index === 0}
                                            className={`p-1 rounded ${index === 0 ? 'text-gray-600' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            <ChevronUp className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => moveQuestion(index, 'down')}
                                            disabled={index === questions.length - 1}
                                            className={`p-1 rounded ${index === questions.length - 1 ? 'text-gray-600' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            <ChevronDown className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Toggle Active */}
                                    <button
                                        onClick={() => toggleActive(question)}
                                        className={`px-3 py-1 rounded-lg text-sm ${question.is_active
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-gray-500/20 text-gray-400'
                                            }`}
                                    >
                                        {question.is_active ? 'مفعّل' : 'معطّل'}
                                    </button>

                                    {/* Edit */}
                                    <button
                                        onClick={() => openEditModal(question)}
                                        className="p-2 rounded-lg hover:bg-white/10 text-[#D4AF37] transition-colors"
                                    >
                                        <Edit2 className="w-5 h-5" />
                                    </button>

                                    {/* Delete */}
                                    <button
                                        onClick={() => handleDelete(question.id)}
                                        className="p-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-white">
                                {editingQuestion ? 'تعديل السؤال' : 'إضافة سؤال جديد'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-white"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Question Text */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                نص السؤال
                            </label>
                            <textarea
                                value={formData.text}
                                onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
                                placeholder="أدخل نص السؤال هنا..."
                                className="form-input min-h-[100px] resize-none"
                                rows={3}
                            />
                        </div>

                        {/* Options */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-4">
                                <label className="text-sm font-medium text-gray-300">
                                    الخيارات
                                </label>
                                <button
                                    type="button"
                                    onClick={addOption}
                                    className="text-[#D4AF37] hover:text-[#FFD700] text-sm flex items-center gap-1"
                                >
                                    <Plus className="w-4 h-4" />
                                    إضافة خيار
                                </button>
                            </div>

                            <div className="space-y-3">
                                {formData.options.map((opt, index) => (
                                    <div key={index} className="flex gap-3 items-start">
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                value={opt.text}
                                                onChange={(e) => updateOption(index, 'text', e.target.value)}
                                                placeholder={`الخيار ${index + 1}`}
                                                className="form-input"
                                            />
                                        </div>
                                        <div className="w-24">
                                            <input
                                                type="number"
                                                value={opt.points}
                                                onChange={(e) => updateOption(index, 'points', e.target.value)}
                                                placeholder="النقاط"
                                                className="form-input text-center"
                                                min="0"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeOption(index)}
                                            disabled={formData.options.length <= 1}
                                            className={`p-3 rounded-lg ${formData.options.length <= 1
                                                    ? 'text-gray-600 cursor-not-allowed'
                                                    : 'text-red-400 hover:bg-red-500/10'
                                                }`}
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-6 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="gold-button flex items-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        جاري الحفظ...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-5 h-5" />
                                        حفظ
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
