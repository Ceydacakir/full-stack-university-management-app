import { useEffect, useState, useContext } from "react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";
import BackButton from "../components/BackButton";
import FormInput from "../components/FormInput";
import FacultyDepartmentSelect from "../components/FacultyDepartmentSelect";
import FormSelect from "../components/FormSelect";
import { TEACHER_TITLES } from "../const/TeacherTitles";

import {
    Users,
    User,
    UserCircle,
    Lock,
    Plus,
    Search,
    GraduationCap,
    Building2,
    Edit3,
    Trash2,
    X,
    Briefcase,
    FilterX
} from "lucide-react";

const Teachers = () => {
    const { user } = useContext(AuthContext);
    const [teachers, setTeachers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const isAdmin = user?.role === "Admin";
    const isTeacher = user?.role === "Teacher";
    const isStudent = user?.role === "Student";

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        name: "",
        lastName: "",
        departmentId: "",
        title: ""
    });

    const loadData = async () => {
        try {
            if (isAdmin) {
                API.get("/teachers")
                    .then(res => setTeachers(res.data))
                    .catch(err => console.error("Akademisyenler yüklenemedi", err));
                const deptRes = await API.get("/departments");
                setDepartments(deptRes.data);
            } else if (isTeacher) {
                API.get(`/teachers/${user.userId}`)
                    .then(res => {
                        const teacherInfo = res.data;
                        return API.get(`/departments/${teacherInfo.departmentId}/teachers`);
                    })
                    .then(res => setTeachers(res.data))
                    .catch(err => console.error("Akademisyenler yüklenemedi", err));
            } else if (isStudent) {
                API.get(`/students/${user.userId}`)
                    .then(res => {
                        const studentInfo = res.data;
                        return API.get(`/departments/${studentInfo.departmentId}/teachers`);
                    })
                    .then(res => setTeachers(res.data))
                    .catch(err => console.error("Akademisyenler yüklenemedi", err));
            }
        } catch (err) {
            console.error("Veri çekilemedi", err);
        }
    };

    useEffect(() => {
        loadData();
    }, [isAdmin, isTeacher, isStudent, user.userId]);

    const filteredTeachers = teachers.filter(t =>
        `${t.name} ${t.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.departmentName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const openEditModal = (teacher) => {
        setIsAdding(false);
        setFormData({
            id: teacher.id,
            name: teacher.name,
            lastName: teacher.lastName,
            departmentId: teacher.departmentId,
            title: teacher.title
        });
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setIsAdding(true);
        setFormData({
            id: null,
            name: "",
            lastName: "",
            departmentId: "",
            title: ""
        });
        setIsModalOpen(true);
    }

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await API.put("/teachers", formData);
            loadData();
            closeModal();
        } catch (err) {
            alert("Güncelleme sırasında bir hata oluştu.");
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await API.post("/teachers/CreateWithUser", formData);
            loadData();
            closeModal();
        } catch (err) {
            alert("Ekleme sırasında bir hata oluştu.");
        }
    };

    const handleDelete = async (id) => {
        if (isAdmin) {
            if (window.confirm("Bu akademisyeni silmek istediğinize emin misiniz?")) {
                try {
                    await API.delete(`/teachers/${id}`);
                    loadData();
                } catch (err) {
                    alert("Silme işlemi başarısız.");
                }
            }
        }
    };

    return (
        <div className="p-4 md:p-8 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <BackButton />

                {/* Üst Başlık ve Arama */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 mt-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center text-blue-600">
                            <Users size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">
                                Akademik Personel Kadrosu
                            </h1>
                            <p className="text-gray-500 font-medium">
                                {isAdmin
                                    ? "Sistemdeki tüm akademisyenleri listeleyin."
                                    : "Bölümünüze ait akademisyenleri listeleyin."}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder={`${isAdmin ? "Akademisyen veya bölüm ara..." : "İsim ile ara..."}`}
                                className="pl-12 pr-6 py-3.5 border border-slate-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-white shadow-sm w-full sm:w-80 font-medium"
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {isAdmin && (
                            <button
                                onClick={() => openAddModal()}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-lg font-bold transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 group active:scale-95"
                            >
                                <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                <span className="whitespace-nowrap">Yeni Akademisyen Ekle</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Tablo Konteynırı */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-gray-100">
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">
                                        <div className="flex items-center gap-2"><GraduationCap size={14} /> Akademik Bilgiler</div>
                                    </th>
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">
                                        <div className="flex items-center gap-2"><Building2 size={14} /> Bağlı Olduğu Bölüm</div>
                                    </th>
                                    {isAdmin && <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400 text-right">Eylemler</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredTeachers.map((t) => (
                                    <tr key={t.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="p-5">
                                            <div className="flex items-center gap-4">
                                                {/* Profil Avatarı (Baş harf yerine ikon destekli) */}
                                                <div className="w-12 h-12 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg flex items-center justify-center text-blue-600 font-bold border border-slate-200 group-hover:border-blue-200 group-hover:bg-blue-50 transition-all">
                                                    <span>{t.name[0]}</span>
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-lg font-black uppercase tracking-wider">
                                                            {t.title}
                                                        </span>
                                                    </div>
                                                    <div className="font-bold text-gray-800 text-lg group-hover:text-blue-700 transition-colors">
                                                        {t.name} {t.lastName}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center gap-2.5 text-slate-600 font-semibold">
                                                {t.departmentName}
                                            </div>
                                        </td>
                                        {isAdmin && (
                                            <td className="p-5 text-right">
                                                <button
                                                    onClick={() => openEditModal(t)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit3 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(t.id)}
                                                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                    title="Sil"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}

                                {filteredTeachers.length === 0 && (
                                    <tr>
                                        <td colSpan={2} className="p-20 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="p-4 bg-slate-50 rounded-full">
                                                    <FilterX size={48} className="text-slate-300" />
                                                </div>
                                                <p className="text-slate-400 font-bold text-lg">Aradığınız kriterlerde kimse bulunamadı.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Alt Bilgi */}
                <div className="mt-8 flex items-center justify-center">
                    <div className="bg-white border border-slate-200 px-5 py-2 rounded-2xl shadow-sm">
                        <p className="text-sm font-bold text-slate-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                            Toplam {filteredTeachers.length} Akademik Personel
                        </p>
                    </div>
                </div>

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl w-full max-w-xl overflow-hidden border border-white animate-in zoom-in-95 duration-200">
                            <div className="p-6 pb-2 flex justify-between items-center">
                                <h2 className="text-xl font-black text-gray-800 flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                        <Edit3 size={24} />
                                    </div>
                                    {isAdding ? "Yeni Akademik Personel Ekle" : "Akademik Personeli Düzenle"}
                                </h2>
                                <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={isAdding ? handleAdd : handleUpdate} className="p-8 pt-4 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    {isAdding && (
                                        <FormInput
                                            label="Kullanıcı Adı"
                                            icon={User}
                                            value={formData.username}
                                            placeholder="Kullanıcı Adı"
                                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                                        />
                                    )}
                                    {isAdding && (
                                        <FormInput
                                            label="Şifre"
                                            icon={Lock}
                                            type="password"
                                            value={formData.password}
                                            placeholder="••••••••"
                                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    )}
                                    <FormInput
                                        label="Ad"
                                        icon={User}
                                        value={formData.name}
                                        placeholder="Adı"
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                    <FormInput
                                        label="Soyad"
                                        icon={UserCircle}
                                        value={formData.lastName}
                                        placeholder="Soyadı"
                                        onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                    />
                                </div>

                                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                    <FormSelect
                                        label="Akademik Ünvan"
                                        icon={Briefcase}
                                        options={TEACHER_TITLES}
                                        value={formData.title ?? ""}
                                        placeholder="Ünvan Seçiniz"
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>

                                <FacultyDepartmentSelect
                                    allDepartments={departments}
                                    defaultDepartmentId={teachers.find(s => s.id === formData.id)?.departmentId || null}
                                    onChange={(id) => setFormData({ ...formData, departmentId: id })}
                                />

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-lg font-bold hover:bg-slate-200 transition-colors"
                                    >
                                        Vazgeç
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2"
                                    >
                                        {isAdding ? "Ekle" : "Güncelle"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Teachers;