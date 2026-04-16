using UniversityManagement.Entities.Enums;

namespace UniversityManagement.DTOs.AuthDTOs
{
    public class RegisterDto
    {
        public string Username { get; set; }
        public string Password { get; set; }
        public UserRoles Role { get; set; }
        public string? Name { get; set; }
        public string? LastName { get; set; }
        public string? TeacherTitle { get; set; }
        public Guid DepartmentId { get; set; }
    }
}