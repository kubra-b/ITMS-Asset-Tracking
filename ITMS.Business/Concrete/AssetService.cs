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
    var modelRepo = _unitOfWork.GetRepository<AssetModel>(); // 👈 AssetModel yaptık!

    var assets = await repo.GetAllAsync();
    var models = await modelRepo.GetAllAsync();

    return assets
        .Where(a => !a.IsDeleted)
        .Select(a =>
        {
            var model = models.FirstOrDefault(m => m.Id == a.ModelId);

            return new AssetListDto
            {
                Id = a.Id,
                AssetTag = a.AssetTag,
                SerialNumber = a.SerialNumber,
                Status = a.Status.ToString(),
                ModelName = model != null ? model.Name : "-", // 👈 Model adını aldık
                Cost = a.Cost,
                PurchaseDate = a.PurchaseDate
            };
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
    var modelRepo = _unitOfWork.GetRepository<AssetModel>();

    int targetModelId = 1; // Varsayılan ID

    // Frontend'den modelName geldiyse kontrol et
    if (!string.IsNullOrWhiteSpace(dto.ModelName))
    {
        var allModels = await modelRepo.GetAllAsync();
        var existingModel = allModels.FirstOrDefault(m => m.Name.ToLower() == dto.ModelName.Trim().ToLower());

        if (existingModel != null)
        {
            targetModelId = existingModel.Id;
        }
        else
        {
            // 🎯 KRİTİK NOKTA: Model oluştururken BrandId de vermek zorundayız!
           // 🎯 KRİTİK NOKTA: Model oluştururken BrandId de vermek zorundayız!
var newModel = new AssetModel
{
    Name = dto.ModelName.Trim(),
    BrandId = dto.BrandId ?? 1
};

            await modelRepo.AddAsync(newModel);
            await _unitOfWork.SaveChangesAsync(); // Yeni model DB'ye yazıldı ve Id üretildi
            
            targetModelId = newModel.Id; // Gerçekleşen yeni ID alındı
        }
    }

    var newAsset = new Asset
    {
        AssetTag = dto.AssetTag ?? string.Empty,
        SerialNumber = dto.SerialNumber ?? string.Empty,
        CategoryId = dto.CategoryId > 0 ? dto.CategoryId : 1,
        BrandId = dto.BrandId > 0 ? dto.BrandId : 1,
        ModelId = targetModelId, // 👈 Artık yeni eklenen modelin ID'si başarıyla buraya atanacak
        Cost = dto.Cost,
        PurchaseDate = dto.PurchaseDate,
        WarrantyEndDate = dto.WarrantyEndDate,
        Notes = dto.Notes
    };

    await repo.AddAsync(newAsset);
    await _unitOfWork.SaveChangesAsync();
}



public async Task UpdateAssetAsync(int id, AssetCreateDto dto)
{
    var repo = _unitOfWork.GetRepository<Asset>();
    var modelRepo = _unitOfWork.GetRepository<AssetModel>();

    var existingAsset = await repo.GetByIdAsync(id);
    if (existingAsset == null) return;

    int? targetModelId = existingAsset.ModelId;

    // Eğer ModelName değiştirildiyse model kontrolü / yeni model oluşturma yapalım
    if (!string.IsNullOrWhiteSpace(dto.ModelName))
    {
        var allModels = await modelRepo.GetAllAsync();
        var existingModel = allModels.FirstOrDefault(m => m.Name.ToLower() == dto.ModelName.Trim().ToLower());

        if (existingModel != null)
        {
            targetModelId = existingModel.Id;
        }
        else
        {
            var newModel = new AssetModel
            {
                Name = dto.ModelName.Trim(),
                BrandId = dto.BrandId ?? 1
            };

            await modelRepo.AddAsync(newModel);
            await _unitOfWork.SaveChangesAsync();
            targetModelId = newModel.Id;
        }
    }

    // Alanları güncelle
    existingAsset.AssetTag = dto.AssetTag ?? existingAsset.AssetTag;
    existingAsset.SerialNumber = dto.SerialNumber ?? existingAsset.SerialNumber;
    existingAsset.ModelId = targetModelId;
    if (dto.Cost > 0) existingAsset.Cost = dto.Cost;
    if (dto.PurchaseDate != default) existingAsset.PurchaseDate = dto.PurchaseDate;
    if (dto.WarrantyEndDate != null) existingAsset.WarrantyEndDate = dto.WarrantyEndDate;
    if (!string.IsNullOrWhiteSpace(dto.Notes)) existingAsset.Notes = dto.Notes;

    repo.Update(existingAsset); // Veya ORM yapına göre gerekmiyorsa doğrudan SaveChanges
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