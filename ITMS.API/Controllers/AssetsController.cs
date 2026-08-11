using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ITMS.Business.Abstract;
using ITMS.Business.DTOs.AssetDTOs;


namespace ITMS.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AssetsController : ControllerBase
{
    private readonly IAssetService _assetService;

    public AssetsController(IAssetService assetService)
    {
        _assetService = assetService;
    }

    // GET: api/assets
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var assets = await _assetService.GetAllAssetsAsync();
        return Ok(assets);
    }

    // GET: api/assets/5
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var asset = await _assetService.GetAssetByIdAsync(id);
        if (asset == null)
            return NotFound("Aranan demirbaş bulunamadı.");

        return Ok(asset);
    }

    // POST: api/assets
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AssetCreateDto dto)
    {
        await _assetService.CreateAssetAsync(dto);
        return Ok("Demirbaş başarıyla kaydedildi.");
    }

    // DELETE: api/assets/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _assetService.DeleteAssetAsync(id);
        return Ok("Demirbaş silindi (Soft Delete).");
    }
    [HttpPut("{id}")]
public async Task<IActionResult> UpdateAsset(int id, [FromBody] AssetCreateDto dto)
{
    await _assetService.UpdateAssetAsync(id, dto);
    return Ok("Varlık başarıyla güncellendi.");
}
}