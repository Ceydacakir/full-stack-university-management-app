using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UniversityManagement.DTOs.CourseDTOs
{
    public class StudentCourseDto
    {
        public Guid StudentId { get; set; }
        public string StudentFullName { get; set; }

        public Guid CourseId { get; set; }
        public string CourseName { get; set; }
    }

    public class EnrollStudentDto
    {
        public Guid StudentId { get; set; }
        public Guid CourseId { get; set; }
    }
}
