using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniversityManagement.Business.Services;

namespace UniversityManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DepartmentsController : ControllerBase
    {
        private readonly IDepartmentService _service;

        public DepartmentsController(IDepartmentService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
            => Ok(await _service.GetByIdAsync(id));

        [HttpGet("with-counts")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllWithCounts()
        {
            return Ok(await _service.GetAllWithCountsAsync());
        }

        [HttpGet("{id}/students")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> GetStudents(Guid id)
            => Ok(await _service.GetStudentsByDepartment(id));

        [HttpGet("{id}/teachers")]
        [Authorize(Roles = "Admin,Teacher,Student")]
        public async Task<IActionResult> GetTeachers(Guid id)
            => Ok(await _service.GetTeachersByDepartment(id));

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateDepartmentDto dto)
        {
            await _service.AddAsync(dto);
            return StatusCode(201);
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(UpdateDepartmentDto dto)
        {
            if (dto.Id == Guid.Empty)
            {
                return BadRequest("Güncellenecek bölümün ID'si belirtilmedi.");
            }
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