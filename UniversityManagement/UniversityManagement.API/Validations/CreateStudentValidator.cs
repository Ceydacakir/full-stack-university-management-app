using FluentValidation;
using UniversityManagement.DTOs.StudentDTOs;

namespace UniversityManagement.API.Validations
{
    public class CreateStudentValidator : AbstractValidator<CreateStudentDto>
    {
        public CreateStudentValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Name boş olamaz")
                .MaximumLength(50);

            RuleFor(x => x.LastName)
                .NotEmpty().WithMessage("LastName boş olamaz")
                .MaximumLength(50);

            RuleFor(x => x.DepartmentId)
                .NotEmpty().WithMessage("DepartmentId boş olamaz");

        }
    }
}