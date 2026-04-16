import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const BackButton = () => {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2.5 px-5 py-2.5 bg-white/90 backdrop-blur-md border border-slate-200 text-slate-600 font-bold text-sm rounded-2xl hover:bg-white hover:text-blue-600 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50/50 transition-all duration-300 mb-8 w-fit active:scale-95"
        >
            <div className="group-hover:-translate-x-1.5 transition-transform duration-300">
                <ArrowLeft size={18} strokeWidth={2.5} />
            </div>
            <span className="tracking-tight">Geri Dön</span>
        </button>
    );
};

export default BackButton;