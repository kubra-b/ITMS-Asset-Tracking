using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Employee;
using ITMS.DataAccess.Abstract;
using ITMS.Entities.Concrete;

namespace ITMS.Business.Concrete;

public class EmployeeService : IEmployeeService
{
    private readonly IUnitOfWork _unitOfWork;

    public EmployeeService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<EmployeeListDto>> GetAllAsync()
    {
        var employeeRepo = _unitOfWork.GetRepository<Employee>();
        var departmentRepo = _unitOfWork.GetRepository<Department>();

        var employees = await employeeRepo.GetAllAsync();
        var departments = await departmentRepo.GetAllAsync();

        return employees
            .Where(e => !e.IsDeleted)
            .Select(e => new EmployeeListDto
            {
                Id = e.Id,
                RegistrationNumber = e.RegistrationNumber,
                FullName = $"{e.FirstName} {e.LastName}",
                Email = e.Email,
                Title = dtoTitleGetir(e), // Unvan kontrolü
                DepartmentName = departments.FirstOrDefault(d => d.Id == e.DepartmentId && !d.IsDeleted)?.Name ?? "Departmansız"
            }).ToList();
    }

    private static string? dtoTitleGetir(Employee e)
    {
        // Entity içinde Title yoksa hata vermemesi için güvenli alan
        return e.GetType().GetProperty("Title")?.GetValue(e)?.ToString();
    }

    public async Task CreateAsync(CreateEmployeeDto dto)
    {
        var repo = _unitOfWork.GetRepository<Employee>();

        var employee = new Employee
        {
            FirstName = dto.FirstName,
            RegistrationNumber = dto.RegistrationNumber?.Trim() ?? string.Empty,
            LastName = dto.LastName,
            Email = dto.Email,
            DepartmentId = dto.DepartmentId,
            CreatedDate = DateTime.UtcNow,
            IsDeleted = false
        };

        await repo.AddAsync(employee);
        await _unitOfWork.SaveChangesAsync();
    }
   public async Task DeleteAsync(int id)
{
    var employeeRepo = _unitOfWork.GetRepository<Employee>();
    var employee = await employeeRepo.GetByIdAsync(id);

    if (employee != null)
    {
        employeeRepo.Delete(employee); // Artık tıkır tıkır tanıyacak!
        await _unitOfWork.SaveChangesAsync();
    }
}
}