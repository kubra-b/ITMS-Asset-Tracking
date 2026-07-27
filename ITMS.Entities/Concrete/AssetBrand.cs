using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;

namespace ITMS.Entities.Concrete;

public class AssetBrand : BaseEntity
{
    public string Name { get; set; } = string.Empty; // Dell, HP, Lenovo

    public ICollection<AssetModel> Models { get; set; } = new List<AssetModel>();
    public ICollection<Asset> Assets { get; set; } = new List<Asset>();
}