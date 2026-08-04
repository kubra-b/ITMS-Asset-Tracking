using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ITMS.Business.DTOs.Employee;

public class EmployeeListDto
{
    public int Id { get; set; }
    public string RegistrationNumber { get; set; } = string.Empty;
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string? Title { get; set; }
    public string DepartmentName { get; set; } = null!;
}

public class CreateEmployeeDto
{
    public string FirstName { get; set; } = null!;
    public string RegistrationNumber { get; set; } = null!; //ben ekledim bunu
    public string LastName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string? Title { get; set; }
    public int DepartmentId { get; set; }
}