using AutoMapper;
using Microsoft.EntityFrameworkCore;
using UniversityManagement.Business.Services;
using UniversityManagement.DataAccess.Context;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.Entities.Entities;
using UniversityManagement.Entities.Enums;
using BC = BCrypt.Net.BCrypt;

public class StudentService : IStudentService
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public StudentService(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<List<StudentDto>> GetAllAsync()
    {
        var students = await _context.Students
            .Include(x => x.Department)
            .ToListAsync();

        return _mapper.Map<List<StudentDto>>(students);
    }

    public async Task<StudentDto> GetByIdAsync(Guid id)
    {
        var student = await _context.Students
            .Include(x => x.Department)
            .FirstOrDefaultAsync(x => x.UserId == id);

        return _mapper.Map<StudentDto>(student);
    }

    public async Task<List<StudentDto>> GetStudentsByDepartment(Guid departmentId)
    {
        var students = await _context.Students
               .Where(s => s.DepartmentId == departmentId)
               .ToListAsync();

        return _mapper.Map<List<StudentDto>>(students);
    }

    public async Task AddAsync(CreateStudentDto dto)
    {
        var student = _mapper.Map<Student>(dto);

        await _context.Students.AddAsync(student);
        await _context.SaveChangesAsync();
    }
    public async Task CreateStudentWithUserAsync(CreateStudentAppUserDto dto)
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
                Role = UserRoles.Student
            };

            await _context.Users.AddAsync(newUser);
            await _context.SaveChangesAsync();

            var student = new Student
            {
                UserId = newUser.Id,
                Name = dto.Name,
                LastName = dto.LastName,
                DepartmentId = dto.DepartmentId,
                StudentNumber = new Random().Next(10000, 99999).ToString()
            };

            await _context.Students.AddAsync(student);
            await _context.SaveChangesAsync();

            await transaction.CommitAsync();
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task UpdateAsync(UpdateStudentDto dto)
    {
        var student = await _context.Students.FindAsync(dto.Id);
        if (student == null) return;

        _mapper.Map(dto, student);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id)
    {
        using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            var student = await _context.Students.FindAsync(id);
            if (student == null)
                throw new Exception("Öğrenci bulunamadı.");

            var user = await _context.Users.FindAsync(student.UserId);

            _context.Students.Remove(student);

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