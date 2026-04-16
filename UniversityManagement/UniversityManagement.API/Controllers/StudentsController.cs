using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using UniversityManagement.Business.Services;
using UniversityManagement.DTOs.StudentDTOs;

namespace UniversityManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentsController : ControllerBase
    {
        private readonly IStudentService _service;

        public StudentsController(IStudentService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
            => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Student,Teacher")]
        public async Task<IActionResult> Get(Guid id)
        {
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            var userIdFromToken = User.FindFirst("UserId")?.Value;

            if (userRole == "Student" && userIdFromToken != id.ToString())
            {
                return Forbid("Sadece kendi profil bilgilerinize erişebilirsiniz.");
            }

           var student = await _service.GetByIdAsync(id);
            if (student == null) return NotFound();

            return Ok(student);
        }

        [HttpGet("department/{departmentId}")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> GetStudentsByDepartment(Guid departmentId)
        {
            var students = await _service.GetStudentsByDepartment(departmentId);
            if (students == null) return NotFound();

            return Ok(students);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateStudentDto dto)
        {
            await _service.AddAsync(dto);
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            return StatusCode(201);
        }

        [HttpPost("CreateWithUser")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateWithUser(CreateStudentAppUserDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _service.CreateStudentWithUserAsync(dto);
            return StatusCode(201, "Öğrenci ve kullanıcı hesabı başarıyla oluşturuldu.");
        }


        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(UpdateStudentDto dto)
        {
            await _service.UpdateAsync(dto);
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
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