using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UniversityManagement.DTOs.CourseDTOs
{
    public class UpdateCourseDto
    {
        public Guid Id { get; set; } // Hangi dersin güncelleneceği bilgisi
        public string Code { get; set; }
        public string Name { get; set; }
        public Guid DepartmentId { get; set; }
        public Guid TeacherId { get; set; }
    }
}
