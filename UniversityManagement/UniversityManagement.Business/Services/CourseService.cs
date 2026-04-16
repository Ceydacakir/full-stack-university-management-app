using AutoMapper;
using Microsoft.EntityFrameworkCore;
using UniversityManagement.DataAccess.Context;
using UniversityManagement.DTOs.CourseDTOs;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.Entities.Entities;

namespace UniversityManagement.Business.Services
{
    public class CourseService : ICourseService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public CourseService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<CourseDto>> GetAllFilteredAsync(Guid userId, string role)
        {
            var query = _context.Courses
                .Include(x => x.Department)
                .Include(x => x.Teacher)
                .AsQueryable();

            if (role == "Student")
            {
                var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
                if (student == null) return new List<CourseDto>();
                query = query.Where(c => c.DepartmentId == student.DepartmentId);
            }
            else if (role == "Teacher")
            {
                var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == userId);
                if (teacher == null) return new List<CourseDto>();
                query = query.Where(c => c.DepartmentId == teacher.DepartmentId);
            }

            var courses = await query.ToListAsync();
            return _mapper.Map<List<CourseDto>>(courses);
        }

        public async Task<CourseDto> GetByIdAsync(Guid id)
        {
            var course = await _context.Courses
                .Include(x => x.Department)
                .Include(x => x.Teacher)
                .FirstOrDefaultAsync(x => x.Id == id);
            return _mapper.Map<CourseDto>(course);
        }

        public async Task CreateAsync(CreateCourseDto dto, Guid userId, string role)
        {
            if (role == "Teacher")
            {
                var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == userId);
                if (teacher == null) throw new Exception("Öğretmen kaydı bulunamadı.");

                // Dışarıdan gelen DepartmentId'yi eziyoruz, kendi bölümünü zorunlu kılıyoruz.
                dto.DepartmentId = teacher.DepartmentId;
                dto.TeacherId = teacher.Id;
            }

            var course = _mapper.Map<Course>(dto);
            await _context.Courses.AddAsync(course);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(UpdateCourseDto dto, Guid userId, string role)
        {
            var course = await _context.Courses.FindAsync(dto.Id);
            if (course == null) throw new Exception("Kurs bulunamadı.");

            if (role == "Teacher")
            {
                var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == userId);
                if (teacher == null || course.TeacherId != teacher.Id)
                    throw new Exception("Sadece kendi verdiğiniz kursları güncelleyebilirsiniz.");
            }

            _mapper.Map(dto, course);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id, Guid userId, string role)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var course = await _context.Courses
                    .Include(c => c.StudentCourses)
                    .FirstOrDefaultAsync(c => c.Id == id);

                if (course == null)
                    throw new Exception("Kurs bulunamadı.");

                if (role == "Teacher")
                {
                    var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == userId);
                    if (teacher == null || course.TeacherId != teacher.Id)
                        throw new Exception("Sadece kendi verdiğiniz kursları silebilirsiniz.");
                }

                if (course.StudentCourses != null && course.StudentCourses.Any())
                {
                    _context.StudentCourse.RemoveRange(course.StudentCourses);
                    await _context.SaveChangesAsync();
                }

                _context.Courses.Remove(course);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                throw new Exception($"Silme işlemi sırasında hata oluştu: {ex.Message}");
            }
        }

        public async Task EnrollAsync(Guid courseId, Guid userId)
        {
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
            if (student == null) throw new Exception("Öğrenci kaydı bulunamadı.");

            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) throw new Exception("Ders bulunamadı.");

            var isAlreadyEnrolled = await _context.StudentCourse
                .AnyAsync(sc => sc.StudentId == student.Id && sc.CourseId == courseId);

            if (isAlreadyEnrolled) throw new Exception("Bu derse zaten kayıtlısınız.");

            var enrollment = new StudentCourse
            {
                StudentId = student.Id,
                CourseId = courseId
            };

            _context.StudentCourse.Add(enrollment);
            await _context.SaveChangesAsync();
        }

        public async Task UnenrollAsync(Guid courseId, Guid userId)
        {
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
            if (student == null) throw new Exception("Öğrenci bulunamadı.");

            var enrollment = await _context.StudentCourse
                .FirstOrDefaultAsync(sc => sc.StudentId == student.Id && sc.CourseId == courseId);

            if (enrollment == null) throw new Exception("Bu derse kaydınız bulunmamaktadır.");

            _context.StudentCourse.Remove(enrollment);
            await _context.SaveChangesAsync();
        }
        public async Task<List<Guid>> GetEnrolledCourseIdsAsync(Guid userId)
        {
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
            if (student == null) return new List<Guid>();

            return await _context.StudentCourse
                .Where(sc => sc.StudentId == student.Id)
                .Select(sc => sc.CourseId)
                .ToListAsync();
        }


        public async Task<List<StudentDto>> GetEnrolledStudentsAsync(Guid courseId)
        {
            var students = await _context.StudentCourse
                 .Where(sc => sc.CourseId == courseId)
                 .Select(sc => sc.Student)
                 .ToListAsync();

            return _mapper.Map<List<StudentDto>>(students);
        }
        public async Task AddStudentToCourseAsync(Guid courseId, Guid studentId)
        {
            var isAlreadyEnrolled = await _context.StudentCourse
                .AnyAsync(sc => sc.CourseId == courseId && sc.StudentId == studentId);

            if (isAlreadyEnrolled)
                throw new Exception("Öğrenci bu derse zaten kayıtlı.");


            var enrollment = new StudentCourse
            {
                CourseId = courseId,
                StudentId = studentId
            };

            _context.StudentCourse.Add(enrollment);
            await _context.SaveChangesAsync();
        }

        public async Task RemoveStudentFromCourseAsync(Guid courseId, Guid studentId)
        {
            var record = await _context.StudentCourse
                .FirstOrDefaultAsync(sc => sc.CourseId == courseId && sc.StudentId == studentId);

            if (record != null)
            {
                _context.StudentCourse.Remove(record);
                await _context.SaveChangesAsync();
            }
        }

    }
}