using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.Entities.Entities;

namespace UniversityManagement.Business.Services
{
    public interface IStudentService
    {
        Task<List<StudentDto>> GetAllAsync();
        Task<StudentDto> GetByIdAsync(Guid id);
        Task<List<StudentDto>> GetStudentsByDepartment(Guid departmentId);
        Task AddAsync(CreateStudentDto student);
        Task CreateStudentWithUserAsync(CreateStudentAppUserDto dto);
        Task UpdateAsync(UpdateStudentDto student);
        Task DeleteAsync(Guid id);
    }
}