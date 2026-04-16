using UniversityManagement.DTOs.CourseDTOs;
using UniversityManagement.DTOs.StudentDTOs;

namespace UniversityManagement.Business.Services
{
    public interface ICourseService
    {
        Task<List<CourseDto>> GetAllFilteredAsync(Guid userId, string role);
        Task<CourseDto> GetByIdAsync(Guid id);
        Task CreateAsync(CreateCourseDto dto, Guid userId, string role);
        Task UpdateAsync(UpdateCourseDto dto, Guid userId, string role);
        Task DeleteAsync(Guid id, Guid userId, string role);
        Task<List<Guid>> GetEnrolledCourseIdsAsync(Guid userId);
        Task EnrollAsync(Guid courseId, Guid userId);
        Task UnenrollAsync(Guid courseId, Guid userId);
        Task<List<StudentDto>> GetEnrolledStudentsAsync(Guid courseId);
        Task AddStudentToCourseAsync(Guid courseId, Guid studentId);
        Task RemoveStudentFromCourseAsync(Guid courseId, Guid studentId);
    }
}