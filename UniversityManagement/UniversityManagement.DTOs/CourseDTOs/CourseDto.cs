namespace UniversityManagement.DTOs.CourseDTOs
{
    public class CourseDto
    {
        public Guid Id { get; set; }
        public string Code { get; set; }
        public string Name { get; set; }

        public Guid DepartmentId { get; set; }
        public string DepartmentName { get; set; }

        public Guid TeacherId { get; set; }
        public string TeacherFullName { get; set; }
    }
}
