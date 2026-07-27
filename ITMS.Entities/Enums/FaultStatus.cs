using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ITMS.Entities.Enums
{
    public enum FaultStatus
    {
        Open = 1,         // Yeni Bildirildi
        InProgress = 2,   // İşlemde / Bakımda
        Resolved = 3,     // Çözüldü
        Unrepairable = 4  // Tamir Edilemedi
    }
}
