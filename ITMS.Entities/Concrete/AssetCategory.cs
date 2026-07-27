using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;

namespace ITMS.Entities.Concrete;

public class AssetCategory : BaseEntity
{
    public string Name { get; set; } = string.Empty; // Bilgisayar, Monitör, Yazıcı
    public string? Description { get; set; }

    public ICollection<Asset> Assets { get; set; } = new List<Asset>();
}