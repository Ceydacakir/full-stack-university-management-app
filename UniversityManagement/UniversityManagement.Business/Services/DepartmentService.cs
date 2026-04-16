using AutoMapper;
using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using UniversityManagement.DataAccess.Context;
using UniversityManagement.DTOs.DepartmentDTOs;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.DTOs.TeacherDTOs;
using UniversityManagement.Entities.Entities;

namespace UniversityManagement.Business.Services
{
    public class DepartmentService : IDepartmentService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public DepartmentService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<DepartmentDto>> GetAllAsync()
        {
            var departments = await _context.Departments.ToListAsync();
            return _mapper.Map<List<DepartmentDto>>(departments);
        }

        public async Task<DepartmentDetailDto> GetByIdAsync(Guid id)
        {
            var department = await _context.Departments
                .Include(x => x.Students)
                .Include(x => x.Teachers)
                .FirstOrDefaultAsync(x => x.Id == id);

            return _mapper.Map<DepartmentDetailDto>(department);
        }

        public async Task<List<DepartmentWithCountDto>> GetAllWithCountsAsync()
        {
            return await _context.Departments
                .ProjectTo<DepartmentWithCountDto>(_mapper.ConfigurationProvider)
                .ToListAsync();
        }

        public async Task<List<StudentDto>> GetStudentsByDepartment(Guid id)
        {
            var students = await _context.Students
                .Where(x => x.DepartmentId == id)
                .Include(x => x.Department)
                .ToListAsync();

            return _mapper.Map<List<StudentDto>>(students);
        }

        public async Task<List<TeacherDto>> GetTeachersByDepartment(Guid id)
        {
            var teachers = await _context.Teachers
                .Where(x => x.DepartmentId == id)
                .Include(x => x.Department)
                .ToListAsync();

            return _mapper.Map<List<TeacherDto>>(teachers);
        }

        public async Task AddAsync(CreateDepartmentDto dto)
        {
            var entity = _mapper.Map<Department>(dto);
            await _context.Departments.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(UpdateDepartmentDto dto)
        {
            var entity = _mapper.Map<Department>(dto);
            _context.Departments.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var entity = await _context.Departments.FindAsync(id);

            if (entity == null)
                throw new Exception("Department not found");

            _context.Departments.Remove(entity);
            await _context.SaveChangesAsync();
        }
    }
}