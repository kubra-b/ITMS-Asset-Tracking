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
}