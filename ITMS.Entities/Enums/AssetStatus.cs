using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ITMS.Entities.Enums
{
    public enum AssetStatus
    {
        InStock = 1,    // Boşta / Depoda
        Assigned = 2,   // Zimmetli
        InRepair = 3,   // Arızada / Bakımda
        Scrap = 4       // Hurda / Kullanım Dışı
    }
}

