import React from "react";

const FormSelect = ({
    label,
    icon: Icon,
    options = [],
    value,
    onChange,
    placeholder = "Seçiniz...",
    required = true,
    className = ""
}) => {
    return (
        <div className={`w-full ${className}`}>
            {label && (
                <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <Icon
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none"
                        size={20}
                    />
                )}
                <select
                    value={value}
                    onChange={onChange}
                    required={required}
                    className={`w-full ${Icon ? 'pl-12' : 'px-4'} pr-10 py-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none bg-slate-50 focus:bg-white transition-all appearance-none cursor-pointer text-slate-700`}
                >
                    <option value="" disabled>{placeholder}</option>
                    {options.map((opt, index) => (
                        <option key={index} value={typeof opt === "object" ? opt.value : opt}>
                            {typeof opt === "object" ? opt.label : opt}
                        </option>
                    ))}
                </select>
                {/* Custom Arrow (Opsiyonel: Select okunu özelleştirmek için) */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default FormSelect;