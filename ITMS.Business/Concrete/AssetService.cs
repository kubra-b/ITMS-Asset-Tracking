using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Business.Abstract;
using ITMS.Business.DTOs.AssetDTOs;
using ITMS.DataAccess.Abstract;
using ITMS.Entities.Concrete;

namespace ITMS.Business.Concrete;

public class AssetService : IAssetService
{
    private readonly IUnitOfWork _unitOfWork;

    public AssetService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IEnumerable<AssetListDto>> GetAllAssetsAsync()
    {
        var repo = _unitOfWork.GetRepository<Asset>();
        var assets = await repo.GetAllAsync();

        // Şimdilik manuel mapleme yapıyoruz
        return assets.Select(a => new AssetListDto
        {
            Id = a.Id,
            AssetTag = a.AssetTag,
            SerialNumber = a.SerialNumber,
            Status = a.Status.ToString(),
            Cost = a.Cost,
            PurchaseDate = a.PurchaseDate
        });
    }

    public async Task<AssetListDto?> GetAssetByIdAsync(int id)
    {
        var repo = _unitOfWork.GetRepository<Asset>();
        var asset = await repo.GetByIdAsync(id);

        if (asset == null) return null;

        return new AssetListDto
        {
            Id = asset.Id,
            AssetTag = asset.AssetTag,
            SerialNumber = asset.SerialNumber,
            Status = asset.Status.ToString(),
            Cost = asset.Cost,
            PurchaseDate = asset.PurchaseDate
        };
    }

    public async Task CreateAssetAsync(AssetCreateDto dto)
    {
        var repo = _unitOfWork.GetRepository<Asset>();

        var newAsset = new Asset
        {
            AssetTag = dto.AssetTag,
            SerialNumber = dto.SerialNumber,
            CategoryId = dto.CategoryId,
            BrandId = dto.BrandId,
            ModelId = dto.ModelId,
            Cost = dto.Cost,
            PurchaseDate = dto.PurchaseDate,
            WarrantyEndDate = dto.WarrantyEndDate,
            Notes = dto.Notes
        };

        await repo.AddAsync(newAsset);
        await _unitOfWork.SaveChangesAsync();
    }

    public async Task DeleteAssetAsync(int id)
    {
        var repo = _unitOfWork.GetRepository<Asset>();
        var asset = await repo.GetByIdAsync(id);

        if (asset != null)
        {
            repo.SoftDelete(asset);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}