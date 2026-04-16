namespace UniversityManagement.DTOs.StudentDTOs
{
    public class CreateStudentAppUserDto
    {
        public string Username { get; set; }
        public string Password { get; set; }
        public string Name { get; set; }
        public string LastName { get; set; }
        public Guid DepartmentId { get; set; }
    }
}