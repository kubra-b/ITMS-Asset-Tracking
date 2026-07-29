using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Department;
using Microsoft.AspNetCore.Mvc;

namespace ITMS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DepartmentsController : ControllerBase
{
    private readonly IDepartmentService _departmentService;

    public DepartmentsController(IDepartmentService departmentService)
    {
        _departmentService = departmentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var result = await _departmentService.GetAllAsync();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateDepartmentDto dto)
    {
        await _departmentService.CreateAsync(dto);
        return Ok(new { message = "Departman başarıyla eklendi." });
    }
    [HttpDelete("{id}")]
public async Task<IActionResult> Delete(int id)
{
    try
    {
        // Doğrudan senin servis katmanındaki silme metodunu çağırıyoruz:
        await _departmentService.DeleteAsync(id);
         // Veya servisteki silme metodunun tam adı (örn: DeleteDepartment)
        
        return Ok(new { message = "Departman başarıyla silindi." });
    }
    catch (Exception ex)
    {
        // İlişkili veri (Foreign Key) hatasında sunucunun patlamasını engeller
        return BadRequest(new { 
            message = "Bu departman silinemiyor! Departmana bağlı personeller veya varlıklar var.", 
            detail = ex.InnerException?.Message ?? ex.Message 
        });
    }
}
}
