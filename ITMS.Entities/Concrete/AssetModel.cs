using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;

namespace ITMS.Entities.Concrete;

public class AssetModel : BaseEntity
{
    public string Name { get; set; } = string.Empty; // Latitude 5520, ThinkPad T14

    public int BrandId { get; set; }
    public AssetBrand Brand { get; set; } = null!;

    public ICollection<Asset> Assets { get; set; } = new List<Asset>();
}
