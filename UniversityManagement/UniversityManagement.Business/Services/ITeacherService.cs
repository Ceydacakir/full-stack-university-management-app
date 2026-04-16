using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.DTOs.TeacherDTOs;

namespace UniversityManagement.Business.Services
{
    public interface ITeacherService
    {
        Task<List<TeacherDto>> GetAllAsync();
        Task<TeacherDto> GetByIdAsync(Guid id);
        Task AddAsync(CreateTeacherDto teacher);
        Task CreateTeacherWithUserAsync(CreateTeacherAppUserDto dto);
        Task UpdateAsync(UpdateTeacherDto teacher);
        Task DeleteAsync(Guid id);
    }
}