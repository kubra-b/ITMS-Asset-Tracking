using ITMS.Business.DTOs.Department;

namespace ITMS.Business.Abstract;

public interface IDepartmentService
{
    Task<List<DepartmentDto>> GetAllAsync();
    Task CreateAsync(CreateDepartmentDto dto);
    Task DeleteAsync(int id); // 👈 Bu satırı ekledik!
}