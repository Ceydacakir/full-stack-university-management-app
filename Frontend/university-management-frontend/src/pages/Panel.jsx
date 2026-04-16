import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    LogOut,
    Building2,
    Users,
    GraduationCap,
    Settings,
    FileText,
    Library,
    ChevronRight,
    UserCircle,
    Lock,
    Book
} from "lucide-react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";

const Panel = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalDepartments: 0,
        totalStudents: 0,
        totalTeachers: 0,
        totalCourses: 0
    });
    const [personalInfo, setPersonalInfo] = useState(null);
    const [loading, setLoading] = useState(true);

    const getInitials = (name) => {
        if (!name) return "??";
        const parts = name.split(" ");
        return (parts[0][0] + (parts[parts.length - 1][0] || "")).toUpperCase();
    };

    useEffect(() => {
        const fetchPanelData = async () => {
            try {
                if (user?.role === "Admin") {
                    const [depRes, teachRes, stuRes, crsRes] = await Promise.all([
                        API.get("/departments"),
                        API.get("/teachers"),
                        API.get("/students"),
                        API.get("/courses")
                    ]);
                    setStats({
                        totalDepartments: depRes.data.length,
                        totalTeachers: teachRes.data.length,
                        totalStudents: stuRes.data.length,
                        totalCourses: crsRes.data.length
                    });
                } else {
                    const endpoint = user?.role === "Teacher"
                        ? `/teachers/${user.userId}`
                        : `/students/${user.userId}`;
                    const res = await API.get(endpoint);
                    setPersonalInfo(res.data);
                }
            } catch (err) {
                console.error("Veri yükleme hatası:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchPanelData();
    }, [user]);

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-slate-50">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-bold text-slate-500 tracking-wider uppercase text-xs">Veriler Hazırlanıyor...</p>
            </div>
        </div>
    );

    if (user?.role === "Guest") {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <p className="font-bold text-red-500 tracking-wider uppercase text-xs">Misafir olarak eriştiniz</p>
                </div>
            </div>
        );
    }

    const roleLabels = {
        Admin: "Yönetici",
        Teacher: "Akademisyen",
        Student: "Öğrenci"
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-12">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center mb-12">
                <div className="flex items-center gap-4">
                    <div className="bg-blue-600 p-3 rounded-xl">
                        <LayoutDashboard className="text-white w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Üniversite Paneli</h1>
                        <p className="text-slate-500 mt-1 font-medium">
                            Sisteme <span className="text-blue-600 font-bold">
                                {roleLabels[user?.role] || user?.role}
                            </span> olarak eriştiniz.
                        </p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="mt-4 md:mt-0 flex items-center gap-2 bg-white border-2 border-red-100 text-red-600 hover:bg-red-600 hover:text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 group"
                >
                    <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Güvenli Çıkış
                </button>
            </div>

            <div className="max-w-6xl mx-auto">
                {user?.role === "Admin" && (
                    <>
                        <h2 className="text-sm font-black text-slate-400 mb-6">YÖNETİM ÖZETLERİ</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                            <StatCard title="BÖLÜMLER" count={stats.totalDepartments} color="blue" icon={Building2} />
                            <StatCard title="AKADEMİSYENLER" count={stats.totalTeachers} color="green" icon={Users} />
                            <StatCard title="ÖĞRENCİLER" count={stats.totalStudents} color="purple" icon={GraduationCap} />
                            <StatCard title="DERSLER" count={stats.totalCourses} color="yellow" icon={Book} />
                        </div>

                        <h2 className="text-sm font-black text-slate-400 mb-6">HIZLI YÖNETİM MENÜSÜ</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <NavButton label="Bölüm İşlemleri" icon={Settings} onClick={() => navigate("/departments")} />
                            <NavButton label="Akademisyen Listesi" icon={FileText} onClick={() => navigate("/teachers")} />
                            <NavButton label="Öğrenci Kayıtları" icon={Library} onClick={() => navigate("/students")} />
                            <NavButton label="Ders Kayıtları" icon={Book} onClick={() => navigate("/courses")} />
                        </div>
                    </>
                )}

                {(user?.role === "Teacher" || user?.role === "Student") && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-white max-w-full rounded-xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden h-fit">
                            <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                            <div className="px-6 pb-8">
                                <div className="relative -mt-12 mb-4 flex justify-center">
                                    <div className="w-24 h-24 bg-white rounded-2xl shadow-md border-4 border-white flex items-center justify-center text-3xl font-black text-blue-600">
                                        {getInitials(user?.fullName)}
                                    </div>
                                </div>
                                <div className="text-center mb-6">
                                    <h3 className="text-xl font-black text-slate-800 leading-tight">
                                        {user?.fullName}
                                    </h3>
                                    <p className="text-slate-400 text-sm font-bold mt-1 tracking-tight">@{user?.username}</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                                        <span className="text-[10px] font-black text-slate-400">BÖLÜM</span>
                                        <span className="text-xs font-bold text-slate-700">{personalInfo?.departmentName || "..."}</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                                        <span className="text-[10px] font-black text-slate-400">{user?.role === "Student" ? "ÖĞRENCİ NUMARASI" : "UNVAN"}</span>
                                        <span className="text-xs font-mono font-black text-blue-600">{personalInfo?.studentNumber || personalInfo?.title || "-"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="max-w-full flex flex-col gap-4">
                            {(user?.role === "Teacher") && (
                                <>
                                    <NavButton label="Bölümünüze Kayıtlı Öğrenciler" icon={Users} onClick={() => navigate("/students")} />

                                </>
                            )}
                            <NavButton label="Derslerim" icon={Book} onClick={() => navigate("/courses")} />
                            <NavButton label="Bölümünüze Kayıtlı Akademisyenler" icon={UserCircle} onClick={() => navigate("/teachers")} />
                            <NavButton label="Üniversiteye Kayıtlı Bölümler" icon={Building2} onClick={() => navigate("/departments")} />
                            <NavButton label="Şifrenizi Değiştirin" icon={Lock} onClick={() => navigate("/change-password")} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ title, count, color, icon: Icon }) => {
    const colorStyles = {
        blue: "text-blue-600 bg-blue-50 border-blue-200",
        green: "text-green-600 bg-green-50 border-green-200",
        purple: "text-purple-600 bg-purple-50 border-purple-200",
        yellow: "text-yellow-600 bg-yellor-50 border-yellow-200"
    };

    return (
        <div className={`p-6 rounded-2xl border-2 bg-white shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 ${colorStyles[color]}`}>
            <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-inherit">
                    <Icon size={24} />
                </div>
                <span className="text-4xl font-black">{count}</span>
            </div>
            <p className="text-xs font-black opacity-70">{title}</p>
        </div>
    );
};

const NavButton = ({ label, icon: Icon, onClick }) => (
    <button
        onClick={onClick}
        className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:border-blue-500 hover:shadow-blue-100 hover:shadow-lg transition-all group"
    >
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                <Icon size={20} />
            </div>
            <span className="font-bold text-slate-700 group-hover:text-blue-700">{label}</span>
        </div>
        <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
    </button>
);

export default Panel;