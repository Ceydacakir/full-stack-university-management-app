namespace UniversityManagement.Entities.Entities
{
    public class Teacher
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public string Name { get; set; }
        public string LastName { get; set; }
        public string Title { get; set; }

        public Guid DepartmentId { get; set; }
        public Department Department { get; set; }

        public ICollection<StudentTeacher> StudentTeachers { get; set; }
        public ICollection<Course> Courses { get; set; }
    }
}