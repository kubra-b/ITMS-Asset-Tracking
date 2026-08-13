using System;

using System.Collections.Generic;

using System.Linq;

using System.Text;

using System.Threading.Tasks;



namespace ITMS.Business.DTOs.AssetDTOs;

public class AssetCreateDto
{
    public string AssetTag { get; set; } = string.Empty;
    public string? SerialNumber { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public int? BrandId { get; set; } // BrandId nullable olarak değiştirildi
    public int? ModelId { get; set; }
    public string? Model { get; set; }
    public decimal Cost { get; set; }
    public DateTime PurchaseDate { get; set; }
    public DateTime? WarrantyEndDate { get; set; }
    public string? Notes { get; set; }
    public string? ModelName { get; set; }
}
