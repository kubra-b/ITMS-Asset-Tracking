using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Assignment;
using ITMS.DataAccess.Abstract;
using ITMS.Entities.Concrete;

namespace ITMS.Business.Concrete;

public class AssetAssignmentService : IAssetAssignmentService
{
    private readonly IUnitOfWork _unitOfWork;

    public AssetAssignmentService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<AssignmentListDto>> GetAllAsync()
    {
        var assignmentRepo = _unitOfWork.GetRepository<AssetAssignment>();
        var assetRepo = _unitOfWork.GetRepository<Asset>();
        var employeeRepo = _unitOfWork.GetRepository<Employee>();

        var assignments = await assignmentRepo.GetAllAsync();
        var assets = await assetRepo.GetAllAsync();
        var employees = await employeeRepo.GetAllAsync();

        return assignments
            .Where(a => !a.IsDeleted)
            .Select(a =>
            {
                var asset = assets.FirstOrDefault(ast => ast.Id == a.AssetId);
                var employee = employees.FirstOrDefault(emp => emp.Id == a.EmployeeId);

                return new AssignmentListDto
                {
                    Id = a.Id,
                    AssetId = a.AssetId,
                    AssetTag = asset?.AssetTag ?? "Bilinmiyor",
                    EmployeeName = employee != null ? $"{employee.FirstName} {employee.LastName}" : "Bilinmiyor",
                    AssignedDate = a.AssignedDate,
                    ReturnDate = a.ReturnDate,
                    Notes = a.Notes,
                    IsActive = a.ReturnDate == null
                };
            }).ToList();
    }

  public async Task AssignAssetAsync(CreateAssignmentDto dto)
{
    var assignmentRepo = _unitOfWork.GetRepository<AssetAssignment>();
    var userRepo = _unitOfWork.GetRepository<User>();

    // Veritabanındaki mevcut kullanıcıları çekiyoruz
    var users = await userRepo.GetAllAsync();
    var firstUser = users.FirstOrDefault();

    // KRİTİK: Eğer DB'de kullanıcı yoksa veya bulunamadıysa 
    // Foreign Key hatası vermemesi için geçerli ID'yi alıyoruz:
    int assignedByUserId = firstUser != null ? firstUser.Id : 1;

    var assignment = new AssetAssignment
    {
        AssetId = dto.AssetId,
        EmployeeId = dto.EmployeeId,
        AssignedByUserId = assignedByUserId, // 👈 Foreign Key hatasını önleyen atama
        AssignedDate = DateTime.UtcNow,
        Notes = dto.Notes ?? "Arayüzden atandı",
        IsDeleted = false,
        CreatedDate = DateTime.UtcNow
    };

    await assignmentRepo.AddAsync(assignment);
    await _unitOfWork.SaveChangesAsync();
}
    public async Task ReturnAssetAsync(int assignmentId)
    {
        var assignmentRepo = _unitOfWork.GetRepository<AssetAssignment>();
        var assignments = await assignmentRepo.GetAllAsync();
        var assignment = assignments.FirstOrDefault(a => a.Id == assignmentId);

        if (assignment != null)
        {
            assignment.ReturnDate = DateTime.UtcNow;
            await _unitOfWork.SaveChangesAsync();
        }
    }
}