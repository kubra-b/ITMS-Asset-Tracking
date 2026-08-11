using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Employee;
using Microsoft.AspNetCore.Mvc;

namespace ITMS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class EmployeesController : ControllerBase
{
    private readonly IEmployeeService _employeeService;

    public EmployeesController(IEmployeeService employeeService)
    {
        _employeeService = employeeService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var result = await _employeeService.GetAllAsync();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateEmployeeDto dto)
    {
        await _employeeService.CreateAsync(dto);
        return Ok(new { message = "Çalışan başarıyla eklendi." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _employeeService.DeleteAsync(id);
        return Ok(new { message = "Personel başarıyla silindi." });
    }
   [HttpPut("{id}")]
public async Task<IActionResult> UpdateEmployee(int id, [FromBody] CreateEmployeeDto dto)
{
    await _employeeService.UpdateEmployeeAsync(id, dto);
    return Ok("Personel başarıyla güncellendi.");
}
}