using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Business.DTOs.Department;

namespace ITMS.Business.Abstract;

public interface IDepartmentService
{
    Task<List<DepartmentDto>> GetAllAsync();
    Task CreateAsync(CreateDepartmentDto dto);
}
