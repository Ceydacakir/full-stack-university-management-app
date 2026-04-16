import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children, roles }) => {
    const { user, token, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="flex h-screen items-center justify-center bg-slate-50">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-bold text-slate-500 tracking-wider uppercase text-xs">Yükleniyor...</p>
            </div>
        </div>;
    }

    if (!user || !token) {
        return <Navigate to="/login" />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/panel" />;
    }

    return children;
};

export default PrivateRoute;