using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using UniversityManagement.DataAccess.Context;
using UniversityManagement.DTOs.AuthDTOs;
using UniversityManagement.Entities.Entities;
using UniversityManagement.Entities.Enums;
using BC = BCrypt.Net.BCrypt;

namespace UniversityManagement.Business.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        public AuthService(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        public async Task<AuthResponseDto> Login(LoginDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.Username == dto.Username);

            if (user == null || !BC.Verify(dto.Password, user.Password))
            {
                throw new Exception("Hatalı kullanıcı adı veya şifre.");
            }

            string fullName = user.Username;

            if (user.Role == UserRoles.Student)
            {
                var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == user.Id);
                if (student != null) fullName = $"{student.Name} {student.LastName}";
            }
            else if (user.Role == UserRoles.Teacher)
            {
                var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == user.Id);
                if (teacher != null) fullName = $"{teacher.Name} {teacher.LastName}";
            }

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("UserId", user.Id.ToString())
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(Convert.ToDouble(_config["Jwt:ExpireMinutes"])),
                signingCredentials: creds
            );

            var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

            return new AuthResponseDto
            {
                Token = tokenString,
                Username = user.Username,
                Role = user.Role,
                FullName = fullName,
                UserId = user.Id,
            };
        }

        public async Task Register(RegisterDto dto)
        {
            if (dto.Role != UserRoles.Student && dto.Role != UserRoles.Teacher)
            {
                throw new Exception("Sadece Öğrenci veya Öğretmen kaydı yapılabilir.");
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var existingUser = await _context.Users
                    .FirstOrDefaultAsync(x => x.Username == dto.Username);

                if (existingUser != null)
                    throw new Exception("Bu kullanıcı adı zaten alınmış.");

                var newUser = new AppUser
                {
                    Username = dto.Username,
                    Password = BC.HashPassword(dto.Password),
                    Role = dto.Role
                };

                await _context.Users.AddAsync(newUser);
                await _context.SaveChangesAsync();

                if (dto.Role == UserRoles.Student)
                {
                    await _context.Students.AddAsync(new Student
                    {
                        UserId = newUser.Id,
                        Name = dto.Name ?? "",
                        LastName = dto.LastName ?? "",
                        StudentNumber = new Random().Next(10000, 99999).ToString(),
                        DepartmentId = dto.DepartmentId
                    });
                }
                else if (dto.Role == UserRoles.Teacher)
                {
                    await _context.Teachers.AddAsync(new Teacher
                    {
                        UserId = newUser.Id,
                        Name = dto.Name ?? "",
                        LastName = dto.LastName ?? "",
                        Title = dto.TeacherTitle ?? "Lecturer",
                        DepartmentId = dto.DepartmentId
                    });
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task ChangePassword(ChangePasswordDto dto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(x => x.Id == dto.UserId);
            if (user == null)
                throw new Exception("Kullanıcı bulunamadı.");

            if (!BC.Verify(dto.OldPassword, user.Password))
            {
                throw new Exception("Mevcut şifreniz hatalı.");
            }

            if (dto.OldPassword == dto.NewPassword)
            {
                throw new Exception("Yeni şifre eskisinden farklı olmalıdır.");
            }

            user.Password = BC.HashPassword(dto.NewPassword);
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
        }
    }
}