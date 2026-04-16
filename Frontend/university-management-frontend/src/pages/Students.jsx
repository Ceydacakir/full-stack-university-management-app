import { useEffect, useState, useContext } from "react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";
import BackButton from "../components/BackButton";
import {
    Search,
    Users2,
    Edit3,
    X,
    SearchX,
    Plus,
    User,
    Lock,
    UserCircle,
    Trash2
} from "lucide-react";
import FacultyDepartmentSelect from "../components/FacultyDepartmentSelect";
import FormInput from "../components/FormInput";

const Students = () => {
    const { user } = useContext(AuthContext);
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    // Modal ve Düzenleme State'leri
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        name: "",
        lastName: "",
        departmentId: ""
    });

    const isAdmin = user?.role === "Admin";
    const isTeacher = user?.role === "Teacher";

    const loadData = async () => {
        try {
            // Öğrencileri Getir
            if (isAdmin) {
                const res = await API.get("/students");
                setStudents(res.data);
            } else if (isTeacher) {
                const teacherRes = await API.get(`/teachers/${user.userId}`);
                const res = await API.get(`/departments/${teacherRes.data.departmentId}/students`);
                setStudents(res.data);
            }

            // Bölümleri Getir (Select box için)
            const deptRes = await API.get("/departments");
            setDepartments(deptRes.data);
        } catch (err) {
            console.error("Veri çekilemedi", err);
        }
    };

    useEffect(() => {
        loadData();
    }, [user, isAdmin, isTeacher]);

    const filteredStudents = students.filter(s =>
        `${s.name} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentNumber?.toString().includes(searchTerm)
    );

    const openEditModal = (student) => {
        setIsAdding(false);
        setFormData({
            id: student.id,
            name: student.name,
            lastName: student.lastName,
            departmentId: student.departmentId
        });
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setIsAdding(true);
        setFormData({
            id: null,
            name: "",
            lastName: "",
            departmentId: ""
        });
        setIsModalOpen(true);
    }

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await API.put("/students", formData);
            loadData();
            closeModal();
        } catch (err) {
            alert("Güncelleme sırasında bir hata oluştu.");
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await API.post("/students/CreateWithUser", formData);
            loadData();
            closeModal();
        } catch (err) {
            alert("Ekleme sırasında bir hata oluştu.");
        }
    };

    const handleDelete = async (id) => {
        if (isAdmin) {
            if (window.confirm("Bu öğrenciyi silmek istediğinize emin misiniz?")) {
                try {
                    await API.delete(`/students/${id}`);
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

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 mt-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center text-blue-600">
                            <Users2 size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">
                                {isAdmin ? "Öğrenci Kayıtları" : "Öğrencileriniz"}
                            </h1>
                            <p className="text-gray-500 font-medium">
                                {isAdmin ? "Tüm öğrencileri yönetin." : "Bölümünüzdeki öğrenciler."}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" size={20} />
                            <input
                                type="text"
                                placeholder="İsim veya numara ara..."
                                className="w-full md:w-80 pl-12 pr-4 py-3.5 border border-slate-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-white shadow-sm font-medium"
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {isAdmin && (
                            <button
                                onClick={() => openAddModal()}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-lg font-bold transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 group active:scale-95"
                            >
                                <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                <span className="whitespace-nowrap">Yeni Öğrenci Ekle</span>
                            </button>
                        )}
                    </div>

                </div>

                {/* Tablo */}
                <div className="bg-white shadow-sm border border-gray-100 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-gray-100">
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">Öğrenci Bilgisi</th>
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">Öğrenci No</th>
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">Bölüm</th>
                                    {isAdmin && <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400 text-right">Eylemler</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredStudents.map((s) => (
                                    <tr key={s.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-sm shadow-md">
                                                    {s.name[0]}{s.lastName[0]}
                                                </div>
                                                <div className="font-bold text-gray-800">{s.name} {s.lastName}</div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <span className="font-mono text-sm font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                                                {s.studentNumber}
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center gap-2 text-slate-600 font-semibold">
                                                {s.departmentName || "Tanımlanmamış"}
                                            </div>
                                        </td>
                                        {isAdmin && (
                                            <td className="p-5 text-right">
                                                <button
                                                    onClick={() => openEditModal(s)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                >
                                                    <Edit3 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(s.id)}
                                                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                    title="Sil"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredStudents.length === 0 && (
                        <div className="p-20 text-center flex flex-col items-center justify-center gap-4">
                            <div className="p-4 bg-slate-50 rounded-lg text-slate-300">
                                <SearchX size={48} strokeWidth={1.5} />
                            </div>
                            <p className="text-slate-400 font-bold text-lg">Eşleşen öğrenci kaydı bulunamadı.</p>
                        </div>
                    )}
                </div>


                <div className="mt-6 flex justify-end">
                    <div className="bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm">
                        <p className="text-sm font-bold text-slate-500 flex items-center gap-2">
                            <Users2 size={16} className="text-blue-500" />
                            Kayıtlı Öğrenci: <span className="text-blue-600">{filteredStudents.length}</span>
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
                                    {isAdding ? "Yeni Öğrenci Ekle" : "Öğrenciyi Düzenle"}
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

                                <FacultyDepartmentSelect
                                    allDepartments={departments}
                                    defaultDepartmentId={students.find(s => s.id === formData.id)?.departmentId || null}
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

export default Students;