namespace UniversityManagement.DTOs.DepartmentDTOs
{
    public class DepartmentWithCountDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Faculty { get; set; }
        public int StudentCount { get; set; }
        public int TeacherCount { get; set; }
    }
}
