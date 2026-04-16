using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UniversityManagement.DTOs.CourseDTOs
{
    public class CourseDetailDto
    {
        public Guid Id { get; set; }
        public string Code { get; set; }
        public string Name { get; set; }
        public string DepartmentName { get; set; }
        public string TeacherFullName { get; set; }
        public string TeacherTitle { get; set; }

        public int StudentCount { get; set; }
        public List<string> RegisteredStudentNames { get; set; }
    }
}
