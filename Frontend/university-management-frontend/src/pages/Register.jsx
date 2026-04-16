import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    User,
    Lock,
    UserCircle,
    ArrowLeft,
    CheckCircle2,
    AlertCircle,
    GraduationCap,
    Briefcase
} from "lucide-react";
import API from "../api/api";
import FacultyDepartmentSelect from "../components/FacultyDepartmentSelect";
import FormInput from "../components/FormInput";
import FormSelect from "../components/FormSelect";
import { TEACHER_TITLES } from "../const/TeacherTitles";

const Register = () => {
    const navigate = useNavigate();

    const [role, setRole] = useState("Student");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [lastName, setLastName] = useState("");
    const [title, setTitle] = useState("");
    const [departmentId, setDepartmentId] = useState(null);
    const [allDepartments, setAllDepartments] = useState([]);
    const [message, setMessage] = useState("");

    useEffect(() => {
        API.get("/departments")
            .then(res => {
                const data = res.data;
                setAllDepartments(data);
            })
            .catch(err => console.error("Veriler yüklenemedi", err));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!departmentId) {
            setMessage("Lütfen bir bölüm seçiniz.");
            return;
        }
        const roleValue = role === "Teacher" ? 1 : 2;
        const registerData = {
            username, password, name, lastName,
            role: roleValue,
            departmentId: departmentId,
            teacherTitle: role === "Teacher" ? title : null
        };

        try {
            await API.post("/auth/register", registerData);
            setMessage("Kayıt başarılı! Yönlendiriliyorsunuz...");
            setTimeout(() => navigate("/login"), 2000);
        } catch (err) {
            setMessage(err.response?.data?.message || "Kayıt hatası.");
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-slate-50 p-6">
            <form className="bg-white p-8 rounded-xl shadow-xl w-full max-w-xl border border-gray-100" onSubmit={handleSubmit}>

                <div className="flex flex-col items-center mb-4 relative">
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="absolute left-0 top-0 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h2 className="text-3xl font-black text-gray-800 tracking-tight">Hesap Oluştur</h2>
                    <p className="text-gray-500 mt-1 font-medium text-sm">Üniversite bilgi sistemine hoş geldiniz.</p>
                </div>

                {message && (
                    <div className={`p-4 mb-6 rounded-xl text-sm font-semibold flex items-center gap-3 animate-shake ${message.includes("başarılı")
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                        }`}>
                        {message.includes("başarılı") ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                        {message}
                    </div>
                )}


                <div className="mb-4">
                    <label className="block text-sm font-bold text-slate-700 mb-3 ml-1">Kullanıcı Rolü</label>
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
                        <button
                            type="button"
                            className={`flex-1 py-3 px-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${role === 'Student' ? 'bg-white shadow-md text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                            onClick={() => setRole('Student')}
                        >
                            <GraduationCap size={18} />
                            Öğrenci
                        </button>
                        <button
                            type="button"
                            className={`flex-1 py-3 px-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${role === 'Teacher' ? 'bg-white shadow-md text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                            onClick={() => setRole('Teacher')}
                        >
                            <Briefcase size={18} />
                            Akademisyen
                        </button>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                            label="Ad"
                            icon={User}
                            placeholder="Adınız"
                            onChange={e => setName(e.target.value)}
                        />
                        <FormInput
                            label="Soyad"
                            icon={UserCircle}
                            placeholder="Soyadınız"
                            onChange={e => setLastName(e.target.value)}
                        />
                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                            label="Kullanıcı Adı"
                            icon={User}
                            placeholder="örn: ahmet123"
                            onChange={e => setUsername(e.target.value)}
                        />
                        <FormInput
                            label="Şifre"
                            icon={Lock}
                            type="password"
                            placeholder="••••••••"
                            onChange={e => setPassword(e.target.value)}
                        />
                    </div>

                    {role === "Teacher" && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                            <FormSelect
                                label="Akademik Ünvan"
                                icon={Briefcase}
                                options={TEACHER_TITLES}
                                value={title}
                                placeholder="Ünvan Seçiniz"
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="pt-4 border-t border-slate-100">
                        <FacultyDepartmentSelect
                            allDepartments={allDepartments}
                            defaultDepartmentId={null}
                            onChange={(id) => setDepartmentId(id)}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white p-3 mt-4 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                >
                    Kaydı Tamamla
                </button>

                <div className="pt-4 border-t border-gray-50 text-center">
                    <button
                        onClick={() => navigate("/login")}
                        className="flex items-center justify-center gap-2 w-full text-gray-500 text-sm font-medium hover:text-blue-600 transition group"
                    >
                        Zaten bir hesabınız var mı?
                        <span className="text-blue-600 font-bold group-hover:underline flex items-center gap-1">
                            Hemen Giriş Yap
                        </span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Register;