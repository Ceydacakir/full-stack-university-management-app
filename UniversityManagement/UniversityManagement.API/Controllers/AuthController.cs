using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UniversityManagement.Business.Services;
using UniversityManagement.DTOs.AuthDTOs;

namespace UniversityManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var token = await _authService.Login(dto);
            return Ok(token);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            await _authService.Register(dto);
            return Ok("User created");
        }

        [HttpPost("change-password")]
        [Authorize(Roles = "Admin,Teacher,Student")]
        public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
        {
            var userIdFromToken = User.FindFirst("UserId")?.Value;
            if (userIdFromToken == null || dto.UserId == Guid.Empty) {
                return Forbid("Hatalı istek");
            }
            if (userIdFromToken != dto.UserId.ToString())
            {
                return Forbid("Sadece kendi profil bilgilerinizi güncelleyebilirsiniz.");
            }
            await _authService.ChangePassword(dto);
            return Ok("User passwaord changed");
        }
    }


}