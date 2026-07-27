using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ITMS.Business.DTOs.Assignment;

public class CreateAssignmentDto
{
    public int AssetId { get; set; }
    public int EmployeeId { get; set; }
    public string? Notes { get; set; }
}