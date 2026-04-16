using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UniversityManagement.Business.Services;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.DTOs.TeacherDTOs;

namespace UniversityManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TeachersController : ControllerBase
    {
        private readonly ITeacherService _service;

        public TeachersController(ITeacherService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
            => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> Get(Guid id)
        {
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            var userIdFromToken = User.FindFirst("UserId")?.Value;

            if (userRole == "Teacher" && userIdFromToken != id.ToString())
            {
                return Forbid("Sadece kendi profil bilgilerinize erişebilirsiniz.");
            }

            var teacher = await _service.GetByIdAsync(id);
            if (teacher == null) return NotFound();

            return Ok(teacher);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateTeacherDto dto)
        {
            await _service.AddAsync(dto);
            return StatusCode(201);
        }

        [HttpPost("CreateWithUser")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateWithUser(CreateTeacherAppUserDto dto)
        {
            await _service.CreateTeacherWithUserAsync(dto);
            return StatusCode(201, "Öğretmen ve kullanıcı hesabı başarıyla oluşturuldu.");
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(UpdateTeacherDto dto)
        {
            await _service.UpdateAsync(dto);
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            await _service.DeleteAsync(id);
            return Ok();
        }
    }
}