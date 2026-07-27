using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Common;

namespace ITMS.Entities.Concrete;

public class Department : BaseEntity
{
    public string Name { get; set; } = string.Empty; // Örme, Boyahane, IT, İK
    public string Code { get; set; } = string.Empty; // DEPT-ORM, DEPT-IT

    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
