using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;

namespace ITMS.Entities.Concrete;

public class MaintenanceRecord : BaseEntity
{
    public string ServiceCompany { get; set; } = string.Empty;
    public DateTime MaintenanceDate { get; set; } = DateTime.UtcNow;
    public DateTime? CompletionDate { get; set; }
    public decimal Cost { get; set; }
    public string Description { get; set; } = string.Empty;

    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;

    public int? FaultReportId { get; set; }
    public FaultReport? FaultReport { get; set; }
}