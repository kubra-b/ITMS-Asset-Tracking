using System;

using System.Collections.Generic;

using System.Linq;

using System.Text;

using System.Threading.Tasks;

using ITMS.Business.DTOs.Employee;

namespace ITMS.Business.Abstract;

public interface IEmployeeService
{
    Task<List<EmployeeListDto>> GetAllAsync();
    Task CreateAsync(CreateEmployeeDto dto);
    Task UpdateEmployeeAsync(int id, CreateEmployeeDto dto);
    Task DeleteAsync(int id);
  
}