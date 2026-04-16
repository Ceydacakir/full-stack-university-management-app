using AutoMapper;
using Microsoft.EntityFrameworkCore;
using UniversityManagement.DataAccess.Context;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.DTOs.TeacherDTOs;
using UniversityManagement.Entities.Entities;
using UniversityManagement.Entities.Enums;
using BC = BCrypt.Net.BCrypt;

namespace UniversityManagement.Business.Services
{
    public class TeacherService : ITeacherService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public TeacherService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<TeacherDto>> GetAllAsync()
        {
            var teachers = await _context.Teachers
                .Include(x => x.Department)
                .ToListAsync();

            return _mapper.Map<List<TeacherDto>>(teachers);
        }

        public async Task<TeacherDto> GetByIdAsync(Guid id)
        {
            var teacher = await _context.Teachers
                .Include(x => x.Department)
                .FirstOrDefaultAsync(x => x.UserId == id);

            return _mapper.Map<TeacherDto>(teacher);
        }

        public async Task AddAsync(CreateTeacherDto dto)
        {
            var entity = _mapper.Map<Teacher>(dto);
            await _context.Teachers.AddAsync(entity);
            await _context.SaveChangesAsync();
        }
        public async Task CreateTeacherWithUserAsync(CreateTeacherAppUserDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var existingUser = await _context.Users
                    .FirstOrDefaultAsync(x => x.Username == dto.Username);

                if (existingUser != null)
                    throw new Exception("Bu kullanıcı adı zaten alınmış.");

                var departmentExists = await _context.Departments.AnyAsync(x => x.Id == dto.DepartmentId);
                if (!departmentExists)
                    throw new Exception("Seçilen bölüm geçerli değil.");

                var newUser = new AppUser
                {
                    Username = dto.Username,
                    Password = BC.HashPassword(dto.Password),
                    Role = UserRoles.Teacher
                };

                await _context.Users.AddAsync(newUser);
                await _context.SaveChangesAsync();

                var teacher = new Teacher
                {
                    UserId = newUser.Id,
                    Name = dto.Name,
                    LastName = dto.LastName,
                    DepartmentId = dto.DepartmentId,
                    Title = dto.Title
                };

                await _context.Teachers.AddAsync(teacher);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task UpdateAsync(UpdateTeacherDto dto)
        {
            var teacher = await _context.Teachers.FindAsync(dto.Id);
            if (teacher == null) return;

            _mapper.Map(dto, teacher);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var teacher = await _context.Teachers.FindAsync(id);
                if (teacher == null)
                    throw new Exception("Öğretmen bulunamadı.");

                var user = await _context.Users.FindAsync(teacher.UserId);

                _context.Teachers.Remove(teacher);

                if (user != null)
                {
                    _context.Users.Remove(user);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}