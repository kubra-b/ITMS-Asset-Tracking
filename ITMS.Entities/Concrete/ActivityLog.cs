using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Concrete;

namespace ITMS.Entities.Concrete;

public class ActivityLog
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public string Action { get; set; } = string.Empty; // AssetCreated, AssetAssigned vb.
    public string EntityName { get; set; } = string.Empty; // Asset, User vb.
    public int EntityId { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public string Details { get; set; } = string.Empty;
}
