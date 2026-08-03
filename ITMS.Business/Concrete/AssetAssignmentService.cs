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

            // 🎯 Varlık adını kontrol ediyoruz (Name, AssetName veya SerialNumber hangisi varsa)
            string displayName = asset != null 
    ? (!string.IsNullOrEmpty(asset.SerialNumber) ? asset.SerialNumber : "Cihaz #" + asset.Id) 
    : "Bilinmiyor";

            return new AssignmentListDto
            {
                Id = a.Id,
                AssetId = a.AssetId,
                AssetTag = displayName, // 👈 Güncellenen güvenli ad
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

    // Veritabanındaki ilk mevcut kullanıcıyı alıyoruz
    var users = await userRepo.GetAllAsync();
    var existingUser = users.FirstOrDefault();

    // AssignedByUserId int (non-nullable) olduğu için tipini kesinlikle 'int' yapıyoruz
    int safeUserId = existingUser != null ? existingUser.Id : 1;

    var assignment = new AssetAssignment
    {
        AssetId = dto.AssetId,
        EmployeeId = dto.EmployeeId,
        AssignedByUserId = safeUserId, // 👈 Artık hem C# tip hatası vermeyecek hem DB patlamayacak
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