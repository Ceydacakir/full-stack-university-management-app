namespace UniversityManagement.DTOs.StudentDTOs
{
    public class CreateStudentDto
    {
        public string Name { get; set; }
        public string LastName { get; set; }
        public Guid DepartmentId { get; set; }
    }
}