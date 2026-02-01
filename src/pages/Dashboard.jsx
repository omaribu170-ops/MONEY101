import { useState } from 'react'
import { useNavigate, Outlet, useLocation, Link } from 'react-router-dom'
import {
    Users,
    Video,
    HelpCircle,
    Settings,
    LogOut,
    Menu,
    X,
    LayoutDashboard
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Dashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { signOut } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = async () => {
        await signOut()
        navigate('/admin')
    }

    const navItems = [
        { path: '/admin/dashboard', label: 'المتقدمين', icon: Users },
        { path: '/admin/dashboard/quiz', label: 'إدارة الأسئلة', icon: HelpCircle },
        { path: '/admin/dashboard/video', label: 'إدارة الفيديو', icon: Video },
        { path: '/admin/dashboard/settings', label: 'الإعدادات', icon: Settings },
    ]

    const isActive = (path) => location.pathname === path

    return (
        <div className="min-h-screen flex">
            {/* Mobile Menu Button */}
            <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="fixed top-4 right-4 z-50 p-3 rounded-xl bg-[#1a1a1a] border border-[#D4AF37]/30 md:hidden"
            >
                {sidebarOpen ? (
                    <X className="w-6 h-6 text-[#D4AF37]" />
                ) : (
                    <Menu className="w-6 h-6 text-[#D4AF37]" />
                )}
            </button>

            {/* Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed md:static inset-y-0 right-0 z-40
        w-72 bg-[#0f0f0f] border-l border-white/10
        transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className="p-6 border-b border-white/10">
                        <Link to="/admin/dashboard" className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B8960C] flex items-center justify-center">
                                <LayoutDashboard className="w-5 h-5 text-black" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold gold-text">MONEY 101</h1>
                                <p className="text-xs text-gray-500">لوحة التحكم</p>
                            </div>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    {/* Logout */}
                    <div className="p-4 border-t border-white/10">
                        <button
                            onClick={handleLogout}
                            className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>تسجيل الخروج</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-h-screen bg-[#0a0a0a] md:mr-0">
                <div className="p-4 md:p-8 pt-16 md:pt-8">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
