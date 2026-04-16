using UniversityManagement.DTOs.DepartmentDTOs;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.DTOs.TeacherDTOs;

namespace UniversityManagement.Business.Services
{
    public interface IDepartmentService
    {
        Task<List<DepartmentDto>> GetAllAsync();
        Task<DepartmentDetailDto> GetByIdAsync(Guid id);
        Task<List<DepartmentWithCountDto>> GetAllWithCountsAsync();
        Task<List<StudentDto>> GetStudentsByDepartment(Guid id);
        Task<List<TeacherDto>> GetTeachersByDepartment(Guid id);
        Task AddAsync(CreateDepartmentDto department);
        Task UpdateAsync(UpdateDepartmentDto department);
        Task DeleteAsync(Guid id);
    }
}