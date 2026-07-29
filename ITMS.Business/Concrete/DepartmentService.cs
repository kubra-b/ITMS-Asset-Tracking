using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Department;
using ITMS.DataAccess.Abstract;
using ITMS.Entities.Concrete;

namespace ITMS.Business.Concrete;

public class DepartmentService : IDepartmentService
{
    private readonly IUnitOfWork _unitOfWork;

    public DepartmentService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<DepartmentDto>> GetAllAsync()
    {
        var repo = _unitOfWork.GetRepository<Department>();
        // Parametresiz GetAllAsync çağırıyoruz, ardından bellekte IsDeleted filtresi uyguluyoruz
        var departments = await repo.GetAllAsync();

        return departments
            .Where(d => !d.IsDeleted)
            .Select(d => new DepartmentDto
            {
                Id = d.Id,
                Name = d.Name
            }).ToList();
    }

    public async Task CreateAsync(CreateDepartmentDto dto)
    {
        var repo = _unitOfWork.GetRepository<Department>();

        var department = new Department
        {
            Name = dto.Name,
            CreatedDate = DateTime.UtcNow,
            IsDeleted = false
        };

        await repo.AddAsync(department);
        await _unitOfWork.SaveChangesAsync();
    }
 public async Task DeleteAsync(int id)
{
    var repo = _unitOfWork.GetRepository<Department>(); 

    var department = await repo.GetByIdAsync(id);
    if (department != null)
    {
        department.IsDeleted = true; // 👈 Fiziksel silmek yerine IsDeleted'ı true yapıyoruz
        repo.Update(department);      // 👈 Veya sadece _unitOfWork.SaveChangesAsync()
        await _unitOfWork.SaveChangesAsync();
    }
}
}