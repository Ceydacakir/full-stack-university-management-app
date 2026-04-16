import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { User, Lock, AlertCircle } from "lucide-react";
import API from "../api/api";
import FormInput from "../components/FormInput";

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await API.post("/auth/login", { username, password });
            const authResponse = res.data;

            if (res.status === 200) {
                login(authResponse);
                navigate("/panel");
            }
        } catch (err) {
            const message = typeof err.response?.data === "string"
                ? err.response.data
                : "Giriş başarısız. Bilgilerinizi kontrol edin.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <div className="bg-white p-10 rounded-xl shadow-xl w-full max-w-md border border-gray-100">

                {/* Başlık Bölümü */}
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight">Hoş Geldiniz</h1>
                    <p className="text-gray-500 mt-1 font-medium text-sm">Lütfen bilgilerinizi kullanarak giriş yapın.</p>
                </div>

                {/* Hata Mesajı */}
                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-xl flex items-center gap-3 animate-shake">
                        <AlertCircle size={18} className="shrink-0" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Kullanıcı Adı Input */}
                    <div className="flex flex-col gap-1.5">
                        <FormInput
                            label="Kullanıcı Adı"
                            icon={User}
                            placeholder="Kullanıcı adınızı girin"
                            onChange={e => setUsername(e.target.value)}
                        />
                    </div>

                    {/* Şifre Input */}
                    <div className="flex flex-col gap-1.5">
                        <FormInput
                            label="Şifre"
                            icon={Lock}
                            type="password"
                            placeholder="••••••••"
                            onChange={e => setPassword(e.target.value)}
                        />
                    </div>

                    {/* Giriş Butonu */}
                    <button
                        disabled={loading}
                        className={`w-full p-3 rounded-lg font-bold transition-all duration-300 flex justify-center items-center
                            ${loading
                                ? "bg-gray-400 cursor-not-allowed shadow-none"
                                : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-blue-200"
                            }`}
                    >
                        {loading ? (
                            <>
                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                Giriş Yapılıyor...
                            </>
                        ) : (
                            <>
                                Giriş Yap
                            </>
                        )}
                    </button>
                </form>

                {/* Alt Link Bölümü */}
                <div className="pt-4 border-t border-gray-50 text-center">
                    <button
                        onClick={() => navigate("/register")}
                        className="flex items-center justify-center gap-2 w-full text-gray-500 text-sm font-medium hover:text-blue-600 transition group"
                    >
                        Henüz bir hesabınız yok mu?
                        <span className="text-blue-600 font-bold group-hover:underline flex items-center gap-1">
                            Hemen Kayıt Ol
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;