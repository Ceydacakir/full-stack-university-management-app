import { useEffect, useState, useContext } from "react";
import API from "../api/api";
import BackButton from "../components/BackButton";
import FormInput from "../components/FormInput";
import { AuthContext } from "../context/AuthContext";
import {
    School,
    Plus,
    Edit3,
    Trash2,
    Search,
    Building2,
    X,
    LayoutGrid,
    SearchX
} from "lucide-react";
import { COMMON_FACULTIES } from "../const/CommonFaculties";

const Departments = () => {
    const { user } = useContext(AuthContext);
    const [departments, setDepartments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [newDep, setNewDep] = useState({ name: "", faculty: "" });
    const [editingDep, setEditingDep] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const isAdmin = user?.role === "Admin";

    const fetchDepartments = async () => {
        try {
            if (isAdmin) {
                const res = await API.get("/departments/with-counts");
                setDepartments(res.data);
            } else {
                const res = await API.get("/departments");
                setDepartments(res.data);
            }

        } catch (err) {
            console.error("Veri çekme hatası:", err);
        }
    };

    useEffect(() => { fetchDepartments(); }, []);

    const facultyOptions = [...new Set([
        ...COMMON_FACULTIES,
        ...departments.map(d => d.faculty)
    ])].sort();


    const filteredDepartments = departments.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.faculty.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSave = async (e) => {
        e.preventDefault();
        if (isAdmin) {
            try {
                if (editingDep) {
                    const updateData = {
                        id: editingDep.id,
                        name: newDep.name,
                        faculty: newDep.faculty
                    };
                    await API.put("/departments", updateData);
                } else {
                    await API.post("/departments", newDep);
                }
                closeModal();
                fetchDepartments();
            } catch (err) {
                alert("İşlem sırasında bir hata oluştu.");
            }
        }
    };

    const handleDelete = async (id) => {
        if (isAdmin) {
            if (window.confirm("Bu bölümü silmek istediğinize emin misiniz? Bölüme kayıtlı akademisyenler ve öğrenciler de silenecektir. Bu işlem geri alınamaz.")) {
                try {
                    await API.delete(`/departments/${id}`);
                    fetchDepartments();
                } catch (err) {
                    alert("Silme işlemi başarısız.");
                }
            }
        }
    };

    const openModal = (dep = null) => {
        if (dep) {
            setEditingDep(dep);
            setNewDep({ name: dep.name, faculty: dep.faculty });
        } else {
            setEditingDep(null);
            setNewDep({ name: "", faculty: "" });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setNewDep({ name: "", faculty: "" });
        setEditingDep(null);
    };

    return (
        <div className="p-4 md:p-8 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <BackButton />

                {/* Üst Başlık, Arama ve Ekleme Butonu */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10 mt-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center text-blue-600">
                            <LayoutGrid size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">
                                {isAdmin ? "Bölüm Yönetimi" : "Bölüm Listesi"}
                            </h1>
                            <p className="text-gray-500 font-medium">
                                {isAdmin ? "Tüm akademik birimleri kontrol edin." : "Mevcut bölümleri inceleyin."}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Arama Inputu */}
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Bölüm veya fakülte ara..."
                                className="w-full md:w-72 pl-12 pr-4 py-3.5 border border-slate-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-white shadow-sm font-medium text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {isAdmin && (
                            <button
                                onClick={() => openModal()}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-lg font-bold transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 group active:scale-95"
                            >
                                <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                <span className="whitespace-nowrap">Yeni Bölüm Ekle</span>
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
                                    <th className="p-5 text-xs font-black tracking-widest text-slate-400">
                                        <div className="flex items-center gap-2"><School size={14} /> BÖLÜM ADI</div>
                                    </th>
                                    <th className="p-5 text-xs font-black tracking-widest text-slate-400">
                                        <div className="flex items-center gap-2"><Building2 size={14} /> FAKÜLTE</div>
                                    </th>
                                    {isAdmin && (
                                        <>
                                            <th className="p-5 text-xs font-black tracking-widest text-slate-400 text-center">ÖĞRENCİ SAYISI</th>
                                            <th className="p-5 text-xs font-black tracking-widest text-slate-400 text-center">AKADEMİSYEN SAYISI</th>
                                        </>
                                    )}
                                    {isAdmin && (
                                        <th className="p-5 text-xs font-black tracking-widest text-slate-400 text-right">EYLEMLER</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredDepartments.map((d) => (
                                    <tr key={d.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="p-5">
                                            <div className="font-bold text-gray-800 group-hover:text-blue-700 transition-colors">{d.name}</div>
                                        </td>
                                        <td className="p-5">
                                            <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold tracking-tight inline-flex items-center gap-1.5 border border-slate-200">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                                                {d.faculty}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <>
                                                <td className="p-5 text-center">
                                                    <span className="inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-black border border-blue-100">
                                                        {d.studentCount || 0}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className="inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black border border-indigo-100">
                                                        {d.teacherCount || 0}
                                                    </span>
                                                </td>
                                            </>
                                        )}
                                        {isAdmin && (
                                            <td className="p-5 text-right">
                                                <div className="flex justify-end gap-1">
                                                    <button
                                                        onClick={() => openModal(d)}
                                                        className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                        title="Düzenle"
                                                    >
                                                        <Edit3 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(d.id)}
                                                        className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                        title="Sil"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Sonuç Bulunamadı Durumu */}
                    {filteredDepartments.length === 0 && (
                        <div className="p-20 text-center flex flex-col items-center justify-center gap-4 bg-white">
                            <div className="p-4 bg-slate-50 rounded-lg text-slate-300">
                                <SearchX size={48} strokeWidth={1.5} />
                            </div>
                            <div>
                                <p className="text-slate-500 font-bold text-lg">Eşleşen sonuç bulunamadı.</p>
                                <p className="text-slate-400 text-sm">Farklı bir anahtar kelime denemeye ne dersiniz?</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Alt Bilgi */}
                <div className="mt-8 flex items-center justify-center">
                    <div className="bg-white border border-slate-200 px-5 py-2 rounded-2xl shadow-sm">
                        <p className="text-sm font-bold text-slate-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                            Toplam {filteredDepartments.length} Bölüm Listeleniyor
                        </p>
                    </div>
                </div>
            </div>

            {/* Modal kısmı aynı kalıyor... */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden border border-white animate-in zoom-in-95 duration-200">
                        <div className="p-6 pb-2 flex justify-between items-center">
                            <h2 className="text-2xl font-black text-gray-800 flex items-center gap-3">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                    {editingDep ? <Edit3 size={24} /> : <Plus size={24} />}
                                </div>
                                {editingDep ? "Düzenle" : "Yeni Ekle"}
                            </h2>
                            <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-8 pt-4 space-y-6">
                            <div className="space-y-4">
                                {/* Fakülte Seçimi / Yazımı */}
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                        <Building2 size={18} className="text-blue-500" />
                                        Fakülte
                                    </label>
                                    <div className="relative">
                                        <input
                                            list="faculty-options"
                                            value={newDep.faculty}
                                            placeholder="Fakülte seçin veya yeni yazın..."
                                            className="w-full px-4 py-3.5 border border-slate-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-white font-medium text-sm"
                                            onChange={e => setNewDep({ ...newDep, faculty: e.target.value })}
                                        />
                                        <datalist id="faculty-options">
                                            {facultyOptions.map((fac, index) => (
                                                <option key={index} value={fac} />
                                            ))}
                                        </datalist>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-medium italic">
                                        *Listede yoksa doğrudan yazarak yeni fakülte ekleyebilirsiniz.
                                    </p>
                                </div>
                                <FormInput
                                    label="Bölüm Adı"
                                    icon={School}
                                    value={newDep.name}
                                    placeholder="örn: Bilgisayar Bilimleri"
                                    onChange={e => setNewDep({ ...newDep, name: e.target.value })}
                                />
                            </div>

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
                                    {editingDep ? "Güncelle" : "Kaydet"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Departments;