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
    var departmentRepo = _unitOfWork.GetRepository<Department>(); // 👈 1. Departman Repository Eklendi

    var assignments = await assignmentRepo.GetAllAsync();
    var assets = await assetRepo.GetAllAsync();
    var employees = await employeeRepo.GetAllAsync();
    var departments = await departmentRepo.GetAllAsync(); // 👈 2. Departmanlar Hafızaya Alındı

    return assignments
        .Where(a => !a.IsDeleted)
        .Select(a =>
        {
            var asset = assets.FirstOrDefault(ast => ast.Id == a.AssetId);
            var employee = employees.FirstOrDefault(emp => emp.Id == a.EmployeeId);
            
            // 👈 3. Personelin Departmanı ID üzerinden çekiliyor
            var department = employee != null 
                ? departments.FirstOrDefault(d => d.Id == employee.DepartmentId) 
                : null;

            string displayName = asset != null 
                ? (!string.IsNullOrEmpty(asset.AssetTag) ? asset.AssetTag : "Cihaz #" + asset.Id) 
                : "Bilinmiyor";

            return new AssignmentListDto
            {
                Id = a.Id,
                AssetId = a.AssetId,
                AssetTag = displayName,
                SerialNumber = asset?.SerialNumber ?? "-",
                EmployeeName = employee != null ? $"{employee.FirstName} {employee.LastName}" : "Bilinmiyor",
                AssignedDate = a.AssignedDate,
                
                // 🎯 4. DÜZELTİLEN SATIR (Artık hafızadaki department nesnesinden çekiyor):
                DepartmentName = department != null ? department.Name : "-",
                
                RegistrationNumber = employee?.RegistrationNumber ?? "-",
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

public async Task UpdateAsync(int id, CreateAssignmentDto dto)
{
    var repo = _unitOfWork.GetRepository<AssetAssignment>();
    var existingAssignment = await repo.GetByIdAsync(id);

    if (existingAssignment == null) return;

    if (dto.AssetId > 0) existingAssignment.AssetId = dto.AssetId;
    if (dto.EmployeeId > 0) existingAssignment.EmployeeId = dto.EmployeeId;
    
    // Eğer CreateAssignmentDto içinde tarih alanı yoksa veya farklıysa kontrol edip atayalım:
    // existingAssignment.AssignedDate = DateTime.UtcNow; // Veya tarih kontrolünü şimdilik pasif kılalım:

    repo.Update(existingAssignment);
    await _unitOfWork.SaveChangesAsync();
}
public async Task DeleteAsync(int id)
{
    var assignmentRepo = _unitOfWork.GetRepository<AssetAssignment>();
    var assignments = await assignmentRepo.GetAllAsync();
    var assignment = assignments.FirstOrDefault(a => a.Id == id);

    if (assignment != null)
    {
        // 1. Durumunu silindi yap
        assignment.IsDeleted = true;
        
        // 2. Doğrudan değişiklikleri kaydet (UpdateAsync satırını SİLDİK)
        await _unitOfWork.SaveChangesAsync();
    }
}
}








