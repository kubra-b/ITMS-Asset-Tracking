using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;

namespace ITMS.Entities.Concrete;

public class AssetAssignment : BaseEntity
{
    public DateTime AssignedDate { get; set; } = DateTime.UtcNow;
    public DateTime? ReturnDate { get; set; }
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }

    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;

    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;

    public int AssignedByUserId { get; set; }
    public User AssignedByUser { get; set; } = null!;

    public int? ReturnedByUserId { get; set; }
    public User? ReturnedByUser { get; set; }
}