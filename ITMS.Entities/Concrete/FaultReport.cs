using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;
using ITMS.Entities.Enums;

namespace ITMS.Entities.Concrete;

public class FaultReport : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public FaultPriority Priority { get; set; } = FaultPriority.Medium;
    public FaultStatus Status { get; set; } = FaultStatus.Open;

    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;

    public int ReportedByEmployeeId { get; set; }
    public Employee ReportedByEmployee { get; set; } = null!;

    public ICollection<MaintenanceRecord> MaintenanceRecords { get; set; } = new List<MaintenanceRecord>();
}