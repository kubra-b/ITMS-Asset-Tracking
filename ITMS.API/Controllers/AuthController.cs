using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Auth;
using Microsoft.AspNetCore.Mvc;

namespace ITMS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);
        if (!result)
            return BadRequest(new { message = "Bu e-posta adresi zaten kullanımda." });

        return Ok(new { message = "Kullanıcı kaydı başarıyla oluşturuldu." });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var response = await _authService.LoginAsync(dto);
        if (response == null)
            return Unauthorized(new { message = "E-posta veya şifre hatalı!" });

        // 🎯 response objesindeki verileri alıp yanına 'role' alanını ekleyerek dönüyoruz:
        return Ok(new
        {
            token = response.Token,
            fullName = response.FullName,
            email = response.Email,
            role = response.Role, // 👈 Frontend'in beklediği role alanı eklendi
            expiration = response.Expiration
        });
    }
}