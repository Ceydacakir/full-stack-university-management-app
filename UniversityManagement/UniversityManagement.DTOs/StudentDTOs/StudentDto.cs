namespace UniversityManagement.DTOs.StudentDTOs
{
    public class StudentDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string LastName { get; set; }
        public string StudentNumber { get; set; }
        public string DepartmentName { get; set; }
        public string DepartmentFaculty { get; set; }
        public Guid DepartmentId { get; set; }
    }
}