using UniversityManagement.Entities.Enums;

namespace UniversityManagement.DTOs.AuthDTOs
{
    public class AuthResponseDto
    {
        public string Token { get; set; }
        public string Username { get; set; }
        public UserRoles Role { get; set; }
        public string? FullName { get; set; }

        public Guid UserId { get; set; }
    }
}