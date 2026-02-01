import { useState, useEffect } from 'react'
import { Search, ChevronDown, ChevronUp, Eye, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function SubmissionsTable() {
    const [submissions, setSubmissions] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [sortField, setSortField] = useState('created_at')
    const [sortOrder, setSortOrder] = useState('desc')
    const [selectedSubmission, setSelectedSubmission] = useState(null)
    const [questions, setQuestions] = useState({})

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)

            // Fetch submissions
            const { data: submissionsData, error: submissionsError } = await supabase
                .from('submissions')
                .select('*')
                .order('created_at', { ascending: false })

            if (submissionsError) throw submissionsError
            setSubmissions(submissionsData || [])

            // Fetch questions for reference
            const { data: questionsData, error: questionsError } = await supabase
                .from('questions')
                .select('id, text')

            if (questionsError) throw questionsError

            const questionsMap = {}
            questionsData.forEach(q => {
                questionsMap[q.id] = q.text
            })
            setQuestions(questionsMap)

        } catch (err) {
            console.error('Error fetching data:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
        } else {
            setSortField(field)
            setSortOrder('asc')
        }
    }

    const filteredSubmissions = submissions
        .filter(sub =>
            sub.name?.toLowerCase().includes(search.toLowerCase()) ||
            sub.email?.toLowerCase().includes(search.toLowerCase()) ||
            sub.whatsapp?.includes(search)
        )
        .sort((a, b) => {
            const aVal = a[sortField]
            const bVal = b[sortField]
            const order = sortOrder === 'asc' ? 1 : -1

            if (typeof aVal === 'number') {
                return (aVal - bVal) * order
            }
            return String(aVal).localeCompare(String(bVal)) * order
        })

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const SortIcon = ({ field }) => {
        if (sortField !== field) return null
        return sortOrder === 'asc'
            ? <ChevronUp className="w-4 h-4" />
            : <ChevronDown className="w-4 h-4" />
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
                    المتقدمين
                </h1>
                <p className="text-gray-400">
                    إجمالي المتقدمين: {submissions.length}
                </p>
            </div>

            {/* Search */}
            <div className="glass-card p-4 mb-6">
                <div className="relative">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="البحث بالاسم أو البريد أو الواتساب..."
                        className="form-input pr-12"
                    />
                    <Search className="absolute top-1/2 -translate-y-1/2 right-4 w-5 h-5 text-gray-500" />
                </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th
                                    className="cursor-pointer hover:text-[#FFD700] transition-colors"
                                    onClick={() => handleSort('name')}
                                >
                                    <div className="flex items-center gap-2">
                                        الاسم
                                        <SortIcon field="name" />
                                    </div>
                                </th>
                                <th>الواتساب</th>
                                <th>البريد</th>
                                <th
                                    className="cursor-pointer hover:text-[#FFD700] transition-colors"
                                    onClick={() => handleSort('total_score')}
                                >
                                    <div className="flex items-center gap-2">
                                        النتيجة
                                        <SortIcon field="total_score" />
                                    </div>
                                </th>
                                <th
                                    className="cursor-pointer hover:text-[#FFD700] transition-colors"
                                    onClick={() => handleSort('created_at')}
                                >
                                    <div className="flex items-center gap-2">
                                        التاريخ
                                        <SortIcon field="created_at" />
                                    </div>
                                </th>
                                <th>التفاصيل</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubmissions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-12 text-gray-500">
                                        لا توجد نتائج
                                    </td>
                                </tr>
                            ) : (
                                filteredSubmissions.map((sub) => (
                                    <tr key={sub.id}>
                                        <td className="font-medium text-white">{sub.name}</td>
                                        <td dir="ltr" className="text-left">{sub.whatsapp}</td>
                                        <td dir="ltr" className="text-left">{sub.email}</td>
                                        <td>
                                            <span className="inline-flex px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-semibold">
                                                {sub.total_score}
                                            </span>
                                        </td>
                                        <td className="text-gray-400 text-sm">
                                            {formatDate(sub.created_at)}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => setSelectedSubmission(sub)}
                                                className="p-2 rounded-lg hover:bg-white/10 text-[#D4AF37] transition-colors"
                                                title="عرض التفاصيل"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Details Modal */}
            {selectedSubmission && (
                <div className="modal-overlay" onClick={() => setSelectedSubmission(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-6">
                            <h2 className="text-xl font-bold text-white">تفاصيل المتقدم</h2>
                            <button
                                onClick={() => setSelectedSubmission(null)}
                                className="text-gray-400 hover:text-white"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Contact Info */}
                        <div className="space-y-3 mb-8">
                            <div className="flex justify-between py-3 border-b border-white/10">
                                <span className="text-gray-400">الاسم</span>
                                <span className="text-white font-medium">{selectedSubmission.name}</span>
                            </div>
                            <div className="flex justify-between py-3 border-b border-white/10">
                                <span className="text-gray-400">الواتساب</span>
                                <span className="text-white" dir="ltr">{selectedSubmission.whatsapp}</span>
                            </div>
                            <div className="flex justify-between py-3 border-b border-white/10">
                                <span className="text-gray-400">البريد</span>
                                <span className="text-white" dir="ltr">{selectedSubmission.email}</span>
                            </div>
                            <div className="flex justify-between py-3 border-b border-white/10">
                                <span className="text-gray-400">النتيجة الكلية</span>
                                <span className="text-[#D4AF37] font-bold text-xl">{selectedSubmission.total_score}</span>
                            </div>
                        </div>

                        {/* Answers */}
                        <h3 className="text-lg font-semibold text-white mb-4">الإجابات</h3>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {selectedSubmission.answers?.map((answer, index) => (
                                <div key={index} className="p-4 rounded-xl bg-white/5">
                                    <p className="text-gray-400 text-sm mb-1">
                                        السؤال {index + 1}
                                    </p>
                                    <p className="text-white mb-2">
                                        {questions[answer.question_id] || 'سؤال محذوف'}
                                    </p>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500">النقاط</span>
                                        <span className="text-[#D4AF37] font-semibold">{answer.points}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
