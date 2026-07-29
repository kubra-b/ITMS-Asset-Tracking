using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;
using ITMS.Entities.Enums;

namespace ITMS.Entities.Concrete;

public class Asset : BaseEntity
{
    public string AssetTag { get; set; } = string.Empty; // TXT-IT-00123
    public string SerialNumber { get; set; } = string.Empty;

    // Status alanını dışarıdan rastgele değiştirmeyi engelliyoruz (Encapsulation)
    public AssetStatus Status { get; private set; } = AssetStatus.InStock;

    public DateTime PurchaseDate { get; set; }
    public DateTime? WarrantyEndDate { get; set; }
    public decimal Cost { get; set; }
    public string? Notes { get; set; }

    // İlişkiler
    public int CategoryId { get; set; }
    public AssetCategory Category { get; set; } = null!;

    public int? BrandId { get; set; }
    public AssetBrand? Brand { get; set; } = null!;

    public int? ModelId { get; set; }
    public AssetModel? Model { get; set; } = null!;

    public ICollection<AssetAssignment> Assignments { get; set; } = new List<AssetAssignment>();
    public ICollection<FaultReport> FaultReports { get; set; } = new List<FaultReport>();

    // İş Metotları (Durum Güncellemeleri Kontrollü Yapılır)
    public void MarkAsAssigned()
    {
        if (Status == AssetStatus.InRepair)
            throw new InvalidOperationException("Arızadaki bir demirbaş personele zimmetlenemez!");

        Status = AssetStatus.Assigned;
    }

    public void MarkAsInStock() => Status = AssetStatus.InStock;
    public void MarkAsInRepair() => Status = AssetStatus.InRepair;
    public void MarkAsScrap() => Status = AssetStatus.Scrap;
}