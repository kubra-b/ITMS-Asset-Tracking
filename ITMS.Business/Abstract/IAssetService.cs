using System;

using System.Collections.Generic;

using System.Linq;

using System.Text;

using System.Threading.Tasks;



using ITMS.Business.DTOs.AssetDTOs;

namespace ITMS.Business.Abstract;



public interface IAssetService
{
    Task<IEnumerable<AssetListDto>> GetAllAssetsAsync();
    Task<AssetListDto?> GetAssetByIdAsync(int id);

    Task CreateAssetAsync(AssetCreateDto dto);
    Task DeleteAssetAsync(int id);
    Task UpdateAssetAsync(int id, AssetCreateDto dto);
}