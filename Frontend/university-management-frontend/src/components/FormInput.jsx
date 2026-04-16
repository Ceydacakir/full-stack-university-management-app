import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react"; // Göz ikonları

const FormInput = ({
    label,
    icon: Icon,
    type = "text",
    placeholder,
    value,
    name,
    onChange,
    required = true,
    className = ""
}) => {
    // Şifre görünürlüğü için state
    const [showPassword, setShowPassword] = useState(false);

    // Eğer dışarıdan type="password" gelmişse ve showPassword true ise tipi "text" yap
    const inputType = type === "password" && showPassword ? "text" : type;

    return (
        <div className={`w-full ${className}`}>
            {label && (
                <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {/* Sol İkon */}
                {Icon && (
                    <Icon
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-200"
                        size={20}
                    />
                )}

                {/* Input Alanı */}
                <input
                    name={name}
                    type={inputType}
                    value={value}
                    placeholder={placeholder}
                    onChange={onChange}
                    required={required}
                    className={`w-full ${Icon ? 'pl-12' : 'px-4'} ${type === "password" ? 'pr-12' : 'pr-4'} py-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none bg-slate-50 focus:bg-white transition-all duration-200 text-slate-700 placeholder:text-slate-400`}
                />

                {/* Şifre Maskeleme Butonu (Sadece type="password" ise görünür) */}
                {type === "password" && (
                    <button
                        type="button" // Formu submit etmemesi için önemli
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors focus:outline-none"
                    >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                )}
            </div>
        </div>
    );
};

export default FormInput;