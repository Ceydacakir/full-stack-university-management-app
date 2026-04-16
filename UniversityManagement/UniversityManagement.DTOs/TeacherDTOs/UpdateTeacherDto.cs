public class UpdateTeacherDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public string LastName { get; set; }
    public string Title { get; set; }
    public Guid DepartmentId { get; set; }
}