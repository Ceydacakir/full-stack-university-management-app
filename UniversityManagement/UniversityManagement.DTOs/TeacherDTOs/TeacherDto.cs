namespace UniversityManagement.DTOs.TeacherDTOs
{
    public class TeacherDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string LastName { get; set; }
        public string Title { get; set; }
        public string DepartmentName { get; set; }
        public Guid DepartmentId { get; set; }
    }
}