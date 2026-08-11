using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Assignment;
using Microsoft.AspNetCore.Mvc;

namespace ITMS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AssetAssignmentsController : ControllerBase
{
    private readonly IAssetAssignmentService _assignmentService;

    public AssetAssignmentsController(IAssetAssignmentService assignmentService)
    {
        _assignmentService = assignmentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var result = await _assignmentService.GetAllAsync();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Assign(CreateAssignmentDto dto)
    {
        await _assignmentService.AssignAssetAsync(dto);
        return Ok(new { message = "Demirbaş başarıyla zimmetlendi." });
    }

    [HttpPut("{id}/return")]
    public async Task<IActionResult> ReturnAsset(int id)
    {
        await _assignmentService.ReturnAssetAsync(id);
        return Ok(new { message = "Demirbaş iade alındı." });
    }
    [HttpDelete("{id}")]
public async Task<IActionResult> Delete(int id)
{
    // 🎯 Düzeltildi: ReturnAssetAsync yerine DeleteAsync çağrılıyor
    await _assignmentService.DeleteAsync(id); 
    return Ok(new { message = "Zimmet kaydı başarıyla silindi." });
}
[HttpPut("{id}")]
public async Task<IActionResult> Update(int id, [FromBody] CreateAssignmentDto dto)
{
    await _assignmentService.UpdateAsync(id, dto);
    return Ok("Zimmet kaydı başarıyla güncellendi.");
}

}