import { useEffect, useState, useContext } from "react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";
import BackButton from "../components/BackButton";
import FormInput from "../components/FormInput";
import FacultyDepartmentSelect from "../components/FacultyDepartmentSelect";
import FormSelect from "../components/FormSelect";

import {
    BookOpen,
    Plus,
    Search,
    Edit3,
    Trash2,
    X,
    FilterX,
    Hash,
    User,
    CheckCircle2,
    AlertCircle,
    LogOut,
    Users,      // Yeni eklendi
    UserPlus,   // Yeni eklendi
    UserMinus   // Yeni eklendi
} from "lucide-react";

const Courses = () => {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
    const [userTeacherInfo, setUserTeacherInfo] = useState(null);
    const [teachers, setTeachers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    // --- ÖĞRENCİ YÖNETİMİ İÇİN YENİ STATE'LER ---
    const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [enrolledStudents, setEnrolledStudents] = useState([]);
    const [availableStudents, setAvailableStudents] = useState([]);

    const isAdmin = user?.role === "Admin";
    const isTeacher = user?.role === "Teacher";
    const isStudent = user?.role === "Student";

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        code: "",
        name: "",
        teacherId: "",
        departmentId: ""
    });

    const loadData = async () => {
        try {
            const res = await API.get("/courses");
            setCourses(res.data);

            if (isAdmin) {
                const deptRes = await API.get("/departments");
                setDepartments(deptRes.data);
                const teacherRes = await API.get("/teachers");
                setTeachers(teacherRes.data);
            }

            if (isStudent) {
                const enrolledRes = await API.get("/courses/my-enrolled-ids");
                setEnrolledCourseIds(enrolledRes.data);
            }

            if (isTeacher && user?.userId) {
                const userTeacherData = await API.get(`/teachers/${user.userId}`);
                setUserTeacherInfo(userTeacherData.data);
            }

        } catch (err) {
            console.error("Veriler yüklenemedi", err);
        }
    };

    useEffect(() => {
        loadData();
    }, [user.userId]);

    // --- ÖĞRENCİ YÖNETİM FONKSİYONLARI ---
    const openStudentManageModal = async (course) => {
        setSelectedCourse(course);
        try {
            const [enrolledRes, deptStudentsRes] = await Promise.all([
                API.get(`/courses/${course.id}/students`),
                API.get(`/students/department/${course.departmentId}`)
            ]);
            setEnrolledStudents(enrolledRes.data);
            setAvailableStudents(deptStudentsRes.data);
            setIsStudentModalOpen(true);
        } catch (err) {
            alert("Veriler alınamadı.");
        }
    };

    const handleAddStudent = async (studentId) => {
        try {
            await API.post(`/courses/${selectedCourse.id}/add-student`, { studentId });
            const res = await API.get(`/courses/${selectedCourse.id}/students`);
            setEnrolledStudents(res.data);
        } catch (err) { alert("Ekleme hatası."); }
    };

    const handleRemoveStudent = async (studentId) => {
        try {
            await API.delete(`/courses/${selectedCourse.id}/remove-student/${studentId}`);
            setEnrolledStudents(enrolledStudents.filter(s => s.id !== studentId));
        } catch (err) { alert("Çıkarma hatası."); }
    };

    // --- DERS CRUD FONKSİYONLARI ---
    const filteredCourses = courses.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.teacherFullName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const openAddModal = () => {
        setIsAdding(true);
        setFormData({
            id: null,
            code: "",
            name: "",
            teacherId: isTeacher ? userTeacherInfo?.id : "",
            departmentId: isTeacher ? userTeacherInfo?.departmentId : ""
        });
        setIsModalOpen(true);
    };

    const openEditModal = (course) => {
        setIsAdding(false);
        setFormData({
            id: course.id,
            code: course.code,
            name: course.name,
            teacherId: course.teacherId,
            departmentId: course.departmentId
        });
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        let dataToSubmit = { ...formData };
        if (isTeacher) {
            dataToSubmit.departmentId = userTeacherInfo?.departmentId;
            dataToSubmit.teacherId = userTeacherInfo?.id;
        }
        try {
            if (isAdding) await API.post("/courses", dataToSubmit);
            else await API.put("/courses", dataToSubmit);
            loadData();
            closeModal();
        } catch (err) {
            alert(err.response?.data || "Hata oluştu.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bu dersi silmek istediğinize emin misiniz?")) {
            try {
                await API.delete(`/courses/${id}`);
                loadData();
            } catch (err) {
                alert(err.response?.data || "Silme işlemi başarısız.");
            }
        }
    };

    const handleEnroll = async (courseId) => {
        try {
            await API.post(`/courses/${courseId}/enroll`);
            loadData();
        } catch (err) { alert("Hata."); }
    };

    const handleUnenroll = async (courseId) => {
        try {
            await API.delete(`/courses/${courseId}/unenroll`);
            loadData();
        } catch (err) { alert("Hata."); }
    };

    const filteredTeachersForSelect = teachers.filter(
        t => t.departmentId === formData.departmentId
    );

    return (
        <div className="p-4 md:p-8 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <BackButton />

                {/* Başlık ve Arama Alanı (Senin Tasarımın) */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 mt-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600">
                            <BookOpen size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">Ders İşlemleri</h1>
                            <p className="text-gray-500 font-medium">
                                {isStudent ? "Bölümünüzdeki derslere kayıt olun." : isTeacher ? "Bölüm ve kendi derslerinizi listeleyin" : "Akademik müfredatı yönetin."}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Ders, kod veya hoca ara..."
                                className="pl-12 pr-6 py-3.5 border border-slate-200 rounded-lg focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all bg-white shadow-sm w-full sm:w-72 font-medium"
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {(isAdmin || isTeacher) && (
                            <button
                                onClick={openAddModal}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-lg font-bold transition-all shadow-lg flex items-center justify-center gap-2 active:scale-95"
                            >
                                <Plus size={20} />
                                <span>Yeni Ders Ekle</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Tablo (Senin Tasarımın) */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-gray-100">
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">Ders Bilgileri</th>
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">Akademisyen</th>
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400">Bölüm</th>
                                    <th className="p-5 text-xs font-black uppercase tracking-widest text-slate-400 text-right">Eylemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredCourses.map((c) => {
                                    const isEnrolled = enrolledCourseIds.includes(c.id);
                                    const canManage = isAdmin || (isTeacher && c.teacherId === userTeacherInfo?.id);

                                    return (
                                        <tr key={c.id} className="hover:bg-indigo-50/30 transition-colors">
                                            <td className="p-5">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-indigo-500">{c.code}</span>
                                                    <span className="font-bold text-gray-800 text-lg">{c.name}</span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="text-sm font-semibold text-slate-600">{c.teacherFullName}</div>
                                            </td>
                                            <td className="p-5">
                                                <div className="text-xs text-slate-400">{c.departmentName}</div>
                                            </td>
                                            <td className="p-5 text-right">
                                                <div className="flex justify-end items-center gap-1">
                                                    {isStudent && (
                                                        isEnrolled ? (
                                                            <button onClick={() => handleUnenroll(c.id)} className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ml-auto">
                                                                <LogOut size={16} /> Kaydı İptal Et
                                                            </button>
                                                        ) : (
                                                            <button onClick={() => handleEnroll(c.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ml-auto shadow-md">
                                                                <CheckCircle2 size={16} /> Kayıt Ol
                                                            </button>
                                                        )
                                                    )}

                                                    {/* YÖNETİM BUTONLARI (Users İkonu Eklendi) */}
                                                    {canManage && (
                                                        <>
                                                            <button onClick={() => openStudentManageModal(c)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Öğrencileri Yönet">
                                                                <Users size={18} />
                                                            </button>
                                                            <button onClick={() => openEditModal(c)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Düzenle">
                                                                <Edit3 size={18} />
                                                            </button>
                                                            <button onClick={() => handleDelete(c.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Sil">
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {filteredCourses.length === 0 && (
                        <div className="p-20 text-center flex flex-col items-center gap-4">
                            <FilterX size={48} className="text-slate-200" />
                            <p className="text-slate-400 font-bold">Kriterlere uygun ders bulunamadı.</p>
                        </div>
                    )}
                </div>

                {/* MODAL: Ders Ekle/Düzenle (Senin Tasarımın) */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden border border-white animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                                <h2 className="text-xl font-black text-gray-800 flex items-center gap-3">
                                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                                        <BookOpen size={20} />
                                    </div>
                                    {isAdding ? "Yeni Ders Tanımla" : "Ders Bilgilerini Güncelle"}
                                </h2>
                                <button onClick={closeModal} className="p-2 hover:bg-white rounded-full text-gray-400 shadow-sm"><X size={20} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Ders Kodu" icon={Hash} value={formData.code} placeholder="Örn: BIL101" onChange={e => setFormData({ ...formData, code: e.target.value })} required />
                                    <FormInput label="Ders Adı" icon={BookOpen} value={formData.name} placeholder="Örn: Algoritmalar" onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                                </div>
                                {isAdmin ? (
                                    <>
                                        <FacultyDepartmentSelect allDepartments={departments} defaultDepartmentId={formData.departmentId} onChange={(id) => setFormData({ ...formData, departmentId: id })} />
                                        <FormSelect label="Sorumlu Akademisyen" icon={User} options={filteredTeachersForSelect.map(t => ({ value: t.id, label: `${t.title} ${t.name} ${t.lastName}` }))} value={formData.teacherId} placeholder={formData.departmentId ? "Hoca Seçiniz" : "Önce Bölüm Seçiniz"} onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })} required disabled={!formData.departmentId} />
                                    </>
                                ) : (
                                    <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                                        <AlertCircle className="text-amber-600 mt-0.5" size={20} />
                                        <div className="text-sm">
                                            <p className="font-bold text-amber-800">Bölüm Bilgilendirmesi</p>
                                            <p className="text-amber-700 font-medium">Bu ders otomatik olarak <strong>{userTeacherInfo?.departmentName}</strong> bölümüne atanacaktır.</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={closeModal} className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all">İptal</button>
                                    <button type="submit" className="flex-1 px-6 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                                        {isAdding ? "Dersi Kaydet" : "Değişiklikleri Kaydet"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* MODAL: Öğrenci Yönetimi (Senin Modal Stilinde) */}
                {isStudentModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-white animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                                <h2 className="text-xl font-black text-gray-800 flex items-center gap-3">
                                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                        <Users size={20} />
                                    </div>
                                    Öğrenci Yönetimi: {selectedCourse?.name}
                                </h2>
                                <button onClick={() => setIsStudentModalOpen(false)} className="p-2 hover:bg-white rounded-full text-gray-400 shadow-sm"><X size={20} /></button>
                            </div>
                            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-8">
                                <div>
                                    <h3 className="text-xs font-black text-slate-400 tracking-widest mb-4">KAYITLI ÖĞRENCİLER</h3>
                                    <div className="space-y-2">
                                        {enrolledStudents.map(s => (
                                            <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                                                <span className="font-bold text-gray-700">{s.name} {s.lastName}</span>
                                                <button onClick={() => handleRemoveStudent(s.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"><UserMinus size={20} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xs font-black text-slate-400 tracking-widest mb-4">BÖLÜMDEKİ DİĞER ÖĞRENCİLER</h3>
                                    <div className="space-y-2">
                                        {availableStudents.filter(as => !enrolledStudents.find(es => es.id === as.id)).map(s => (
                                            <div key={s.id} className="flex items-center justify-between p-3 border border-dashed border-slate-200 rounded-xl">
                                                <span className="font-medium text-gray-600">{s.name} {s.lastName}</span>
                                                <button onClick={() => handleAddStudent(s.id)} className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors"><UserPlus size={20} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Courses;