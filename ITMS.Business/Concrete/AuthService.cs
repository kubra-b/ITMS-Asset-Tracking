using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using ITMS.Business.Abstract;
using ITMS.Business.DTOs.Auth;
using ITMS.DataAccess.Abstract;
using ITMS.Entities.Concrete;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace ITMS.Business.Concrete;

public class AuthService : IAuthService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IConfiguration _configuration;

    public AuthService(IUnitOfWork unitOfWork, IConfiguration configuration)
    {
        _unitOfWork = unitOfWork;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto dto)
    {
        var userRepo = _unitOfWork.GetRepository<User>();
        var users = await userRepo.GetAllAsync();
        var user = users.FirstOrDefault(u => u.Email.Equals(dto.Email, StringComparison.OrdinalIgnoreCase) && !u.IsDeleted);

        if (user == null || !VerifyPasswordHash(dto.Password, user.PasswordHash, user.PasswordSalt))
        {
            return null;
        }

        return GenerateJwtToken(user);
    }

    public async Task<bool> RegisterAsync(RegisterDto dto)
    {
        var userRepo = _unitOfWork.GetRepository<User>();
        var users = await userRepo.GetAllAsync();

        if (users.Any(u => u.Email.Equals(dto.Email, StringComparison.OrdinalIgnoreCase) && !u.IsDeleted))
        {
            return false;
        }

        // 1. Rol Kontrolü ve Otomatik Oluşturma (Foreign Key Hatasını Kesin Çözer)
        var roleRepo = _unitOfWork.GetRepository<Role>();
        var roles = await roleRepo.GetAllAsync();
        var defaultRole = roles.FirstOrDefault(r => !r.IsDeleted);

        if (defaultRole == null)
        {
            defaultRole = new Role
            {
                Name = "Admin",
                CreatedDate = DateTime.UtcNow,
                IsDeleted = false
            };
            await roleRepo.AddAsync(defaultRole);
            await _unitOfWork.SaveChangesAsync(); // Rolü veritabanına kaydedip ID almasını sağlıyoruz
        }

        CreatePasswordHash(dto.Password, out byte[] passwordHash, out byte[] passwordSalt);

        // 2. Kullanıcı Oluşturma
        var user = new User
        {
            Email = dto.Email,
            PasswordHash = passwordHash,
            PasswordSalt = passwordSalt,
            RoleId = defaultRole.Id, // Garantili Rol ID'si
            CreatedDate = DateTime.UtcNow,
            IsDeleted = false
        };

        var nameProp = typeof(User).GetProperty("FullName") ?? typeof(User).GetProperty("Username") ?? typeof(User).GetProperty("FirstName");
        if (nameProp != null && nameProp.CanWrite)
        {
            nameProp.SetValue(user, $"{dto.FirstName} {dto.LastName}".Trim());
        }

        await userRepo.AddAsync(user);
        await _unitOfWork.SaveChangesAsync();
        return true;
    }

    // Helper Methods (Şifreleme & Token Üretimi)

    private AuthResponseDto GenerateJwtToken(User user)
    {
        var secretKey = _configuration["JwtSettings:Secret"];
        var issuer = _configuration["JwtSettings:Issuer"];
        var audience = _configuration["JwtSettings:Audience"];
        var expiryMinutes = Convert.ToDouble(_configuration["JwtSettings:ExpiryInMinutes"]);

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        // User isim bilgisini esnek okuma
        string displayName = user.Email;
        var nameProp = typeof(User).GetProperty("FullName") ?? typeof(User).GetProperty("Username") ?? typeof(User).GetProperty("FirstName");
        if (nameProp != null)
        {
            var val = nameProp.GetValue(user)?.ToString();
            if (!string.IsNullOrEmpty(val)) displayName = val;
        }

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, displayName),
            new Claim(ClaimTypes.Role, "User")
        };

        var expiration = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiration,
            signingCredentials: creds
        );

        return new AuthResponseDto
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            FullName = displayName,
            Email = user.Email,
            Expiration = expiration
        };
    }

    private static void CreatePasswordHash(string password, out byte[] passwordHash, out byte[] passwordSalt)
    {
        using var hmac = new HMACSHA512();
        passwordSalt = hmac.Key;
        passwordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
    }

    private static bool VerifyPasswordHash(string password, byte[] passwordHash, byte[] passwordSalt)
    {
        using var hmac = new HMACSHA512(passwordSalt);
        var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
        return computedHash.SequenceEqual(passwordHash);
    }
}