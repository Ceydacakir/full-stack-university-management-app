namespace UniversityManagement.DTOs.StudentDTOs
{
    public class UpdateStudentDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string LastName { get; set; }
        public Guid DepartmentId { get; set; }
    }
}