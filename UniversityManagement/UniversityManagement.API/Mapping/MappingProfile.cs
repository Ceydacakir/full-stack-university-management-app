using AutoMapper;
using UniversityManagement.DTOs.DepartmentDTOs;
using UniversityManagement.DTOs.StudentDTOs;
using UniversityManagement.DTOs.TeacherDTOs;
using UniversityManagement.DTOs.CourseDTOs;
using UniversityManagement.Entities.Entities;

namespace UniversityManagement.API.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Student, StudentDto>()
                .ForMember(dest => dest.DepartmentName,
                    opt => opt.MapFrom(src => src.Department.Name));

            CreateMap<CreateStudentDto, Student>();
            CreateMap<UpdateStudentDto, Student>();

            CreateMap<Department, DepartmentDto>();

            CreateMap<Department, DepartmentDetailDto>()
                .ForMember(dest => dest.Students,
                    opt => opt.MapFrom(src => src.Students.Select(s => s.Name + " " + s.LastName)))
                .ForMember(dest => dest.Teachers,
                    opt => opt.MapFrom(src => src.Teachers.Select(t => t.Name + " " + t.LastName)));

            CreateMap<Department, DepartmentWithCountDto>()
                .ForMember(dest => dest.StudentCount, opt => opt.MapFrom(src => src.Students.Count))
                .ForMember(dest => dest.TeacherCount, opt => opt.MapFrom(src => src.Teachers.Count));


            CreateMap<Teacher, TeacherDto>()
                .ForMember(dest => dest.DepartmentName,
                    opt => opt.MapFrom(src => src.Department.Name));

            CreateMap<CreateDepartmentDto, Department>();
            CreateMap<UpdateDepartmentDto, Department>();

            CreateMap<CreateTeacherDto, Teacher>();
            CreateMap<UpdateTeacherDto, Teacher>();


            // KURS MAPPERLAR
            CreateMap<Course, CourseDto>()
                .ForMember(dest => dest.DepartmentName,
                    opt => opt.MapFrom(src => src.Department.Name))
                .ForMember(dest => dest.TeacherFullName,
                    opt => opt.MapFrom(src => src.Teacher.Name + " " + src.Teacher.LastName));

            CreateMap<Course, CourseDetailDto>()
                .ForMember(dest => dest.DepartmentName,
                    opt => opt.MapFrom(src => src.Department.Name))
                .ForMember(dest => dest.TeacherFullName,
                    opt => opt.MapFrom(src => src.Teacher.Name + " " + src.Teacher.LastName))
                .ForMember(dest => dest.StudentCount,
                    opt => opt.MapFrom(src => src.StudentCourses.Count));


            CreateMap<CreateCourseDto, Course>();
            CreateMap<UpdateCourseDto, Course>();


            CreateMap<StudentCourse, StudentCourseDto>()
                .ForMember(dest => dest.StudentFullName,
                    opt => opt.MapFrom(src => src.Student.Name + " " + src.Student.LastName))
                .ForMember(dest => dest.CourseName,
                    opt => opt.MapFrom(src => src.Course.Name));
        }
    }
}