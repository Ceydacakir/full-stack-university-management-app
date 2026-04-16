using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UniversityManagement.Business.Services;
using UniversityManagement.DTOs.CourseDTOs;

namespace UniversityManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CoursesController : ControllerBase
    {
        private readonly ICourseService _service;

        public CoursesController(ICourseService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Teacher,Student")]
        public async Task<IActionResult> GetAll()
        {
            var userId = Guid.Parse(User.FindFirst("UserId").Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;
            
            var result = await _service.GetAllFilteredAsync(userId, role);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> Create(CreateCourseDto dto)
        {
            var userId = Guid.Parse(User.FindFirst("UserId").Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            try
            {
                await _service.CreateAsync(dto, userId, role);
                return StatusCode(201);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> Update(UpdateCourseDto dto)
        {
            var userId = Guid.Parse(User.FindFirst("UserId").Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            try
            {
                await _service.UpdateAsync(dto, userId, role);
                return Ok();
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.Parse(User.FindFirst("UserId").Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            try
            {
                await _service.DeleteAsync(id, userId, role);
                return Ok();
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("my-enrolled-ids")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetMyEnrolledCourseIds()
        {
            try
            {
                var userIdClaim = Guid.Parse(User.FindFirst("UserId").Value);
                if (userIdClaim == null) return Unauthorized("Kullanıcı kimliği bulunamadı.");

                var enrolledIds = await _service.GetEnrolledCourseIdsAsync(userIdClaim);

                return Ok(enrolledIds);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("{id}/enroll")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> Enroll(Guid id)
        {
            try
            {
                var userId = Guid.Parse(User.FindFirst("UserId").Value);
                await _service.EnrollAsync(id, userId);
                return Ok("Derse başarıyla kayıt olundu.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}/unenroll")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> Unenroll(Guid id)
        {
            try
            {
                var userId = Guid.Parse(User.FindFirst("UserId").Value);
                await _service.UnenrollAsync(id, userId);
                return Ok("Dersten başarıyla çıkıldı.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{id}/students")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> GetEnrolledStudents(Guid id)
        {
            var students = await _service.GetEnrolledStudentsAsync(id);
            return Ok(students);
        }


        [HttpPost("{id}/add-student")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> AddStudentToCourse(Guid id, [FromBody] AddCourseStudentDto request)
        {
            await _service.AddStudentToCourseAsync(id, request.StudentId);
            return Ok();
        }

        [HttpDelete("{id}/remove-student/{studentId}")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> RemoveStudentFromCourse(Guid id, Guid studentId)
        {
            await _service.RemoveStudentFromCourseAsync(id, studentId);
            return Ok();
        }
    }
}