namespace UniversityManagement.Entities.Entities
{
    public class Course
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Code { get; set; }
        public string Name { get; set; }
        public Guid TeacherId { get; set; }
        public Teacher Teacher { get; set; }
        public Guid StudentId { get; set; }
        public ICollection<StudentCourse> StudentCourses { get; set; }
        public Guid DepartmentId { get; set; }
        public Department Department { get; set; }

        // id
        // dersi veren öğretmen
        // dersi alan öğrenciler
        // dersin adı ve kodu
        // dersin açıldığı bölüm
    }
}
