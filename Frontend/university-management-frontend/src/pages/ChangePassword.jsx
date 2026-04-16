import { useState, useContext } from "react";
import API from "../api/api";
import BackButton from "../components/BackButton";
import FormInput from "../components/FormInput";
import { AuthContext } from "../context/AuthContext";
import { Lock, Key } from "lucide-react";


const ChangePassword = () => {
    const { user } = useContext(AuthContext);

    const [passwords, setPasswords] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPasswords(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (passwords.newPassword !== passwords.confirmPassword) {
            alert("Yeni şifreler eşleşmiyor!");
            return;
        }

        if (passwords.newPassword.length < 4) {
            alert("Şifre en az 4 karakter olmalıdır.");
            return;
        }
        if (!user || !user.userId) {
            alert("Kullanıcı bilgisi bulunamadı. Lütfen tekrar giriş yapın.");
            return;
        }

        setLoading(true);
        try {
            await API.post("/auth/change-password", {
                userId: user.userId,
                oldPassword: passwords.oldPassword,
                newPassword: passwords.newPassword
            });
            alert("Şifreniz başarıyla değiştirildi.");
            setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
        } catch (err) {
            alert(err.data.message || "İşlem sırasında bir hata oluştu.");
        } finally {
            setLoading(false);
        }

    };

    return (
        <div className="p-4 md:p-8 bg-slate-50 min-h-screen">
            <div className="max-w-3xl mx-auto">
                <BackButton />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10 mt-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center text-blue-600">
                            <Lock size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">
                                Şifre Değiştir
                            </h1>
                            <p className="text-gray-500 font-medium">
                                Şifrenizi güvenli bir şekilde değiştirin.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handlePasswordChange} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
                    <FormInput
                        label="Eski Şifre"
                        name="oldPassword"
                        type="password"
                        icon={Key}
                        value={passwords.oldPassword}
                        placeholder=" mevcut şifreniz"
                        onChange={handleChange}
                        required
                    />

                    <FormInput
                        label="Yeni Şifre"
                        name="newPassword"
                        type="password"
                        icon={Key}
                        value={passwords.newPassword}
                        placeholder="yeni şifreniz"
                        onChange={handleChange}
                        required
                    />

                    <FormInput
                        label="Yeni Şifre Tekrar"
                        name="confirmPassword"
                        type="password"
                        icon={Key}
                        value={passwords.confirmPassword}
                        placeholder="yeni şifreniz tekrar"
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400"
                    >
                        {loading ? "Güncelleniyor..." : (
                            <>
                                Şifreyi Güncelle
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;