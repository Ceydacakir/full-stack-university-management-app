using System.Collections.Generic;

namespace UniversityManagement.DTOs.DepartmentDTOs
{
    public class DepartmentDetailDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Faculty { get; set; }

        public List<string> Students { get; set; }
        public List<string> Teachers { get; set; }
    }
}