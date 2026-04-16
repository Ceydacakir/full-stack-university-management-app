import React, { useState, useEffect } from "react";
import Select from "react-select";
import { Building, School } from "lucide-react";

const FacultyDepartmentSelect = ({
    allDepartments = [],
    onChange,
    defaultDepartmentId = null
}) => {
    const [faculties, setFaculties] = useState([]);
    const [filteredDepartments, setFilteredDepartments] = useState([]);

    const [selectedFaculty, setSelectedFaculty] = useState(null);
    const [selectedDept, setSelectedDept] = useState(null);

    const customSelectStyles = {
        control: (provided, state) => ({
            ...provided,
            borderRadius: '0.75rem',
            padding: '8px',
            borderWidth: '1px',
            borderColor: state.isFocused ? '#3b82f6' : '#e2e8f0',
            boxShadow: state.isFocused ? '0 0 0 4px #dbeafe' : 'none',
            '&:hover': { borderColor: '#3b82f6' }
        })
    };

    useEffect(() => {
        if (allDepartments.length > 0) {
            const uniqueFaculties = [...new Set(allDepartments.map(item => item.faculty))].map(f => ({
                value: f,
                label: f
            }));
            setFaculties(uniqueFaculties);

            // Eğer dışarıdan default bir ID geldiyse, ilgili fakülte ve bölümü bul
            if (defaultDepartmentId) {
                const foundDept = allDepartments.find(d => d.id === defaultDepartmentId);
                if (foundDept) {
                    const facultyOption = { value: foundDept.faculty, label: foundDept.faculty };
                    const deptOption = { value: foundDept.id, label: foundDept.name };

                    setSelectedFaculty(facultyOption);
                    setSelectedDept(deptOption);

                    // O fakülteye ait bölümleri de filtrele ki liste doğru gözüksün
                    const filtered = allDepartments
                        .filter(dep => dep.faculty === foundDept.faculty)
                        .map(dep => ({ value: dep.id, label: dep.name }));
                    setFilteredDepartments(filtered);
                }
            }
        }
    }, [allDepartments, defaultDepartmentId]);

    // Fakülte değiştiğinde
    const handleFacultyChange = (selected) => {
        setSelectedFaculty(selected);
        setSelectedDept(null);
        onChange(null); // Fakülte değişince ID'yi sıfırla

        if (selected) {
            const filtered = allDepartments
                .filter(dep => dep.faculty === selected.value)
                .map(dep => ({ value: dep.id, label: dep.name }));
            setFilteredDepartments(filtered);
        } else {
            setFilteredDepartments([]);
        }
    };

    // Bölüm değiştiğinde
    const handleDeptChange = (selected) => {
        setSelectedDept(selected);
        // Sadece ID'yi dışarı gönderiyoruz
        onChange(selected ? selected.value : null);
    };

    return (
        <div className="space-y-4">
            {/* Fakülte Seçimi */}
            <div>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-1.5 ml-1">
                    <Building size={16} className="text-slate-400" /> Fakülte
                </label>
                <Select
                    styles={customSelectStyles}
                    options={faculties}
                    value={selectedFaculty}
                    required
                    onChange={handleFacultyChange}
                    placeholder="Fakülte seçin..."
                    isClearable
                />
            </div>

            {/* Bölüm Seçimi */}
            <div>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-1.5 ml-1">
                    <School size={16} className="text-slate-400" /> Bölüm
                </label>
                <Select
                    styles={customSelectStyles}
                    options={filteredDepartments}
                    value={selectedDept}
                    onChange={handleDeptChange}
                    required
                    placeholder={selectedFaculty ? "Bölüm seçin..." : "Önce fakülte seçin"}
                    isDisabled={!selectedFaculty}
                    noOptionsMessage={() => "Bölüm bulunamadı"}
                    isClearable
                />
            </div>
        </div>
    );
};

export default FacultyDepartmentSelect;