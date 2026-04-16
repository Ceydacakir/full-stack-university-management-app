using UniversityManagement.DTOs.AuthDTOs;

namespace UniversityManagement.Business.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto> Login(LoginDto dto);
        Task Register(RegisterDto dto);
        Task ChangePassword(ChangePasswordDto dto);
    }
}