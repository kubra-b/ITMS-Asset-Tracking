using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ITMS.Business.DTOs.Assignment;

public class AssignmentListDto
{
    public int Id { get; set; }
    public int AssetId { get; set; }
    public string AssetTag { get; set; } = null!;
    public string SerialNumber { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = null!;
    public string EmployeeName { get; set; } = null!;
    public string RegistrationNumber { get; set; } = string.Empty;
    public DateTime AssignedDate { get; set; }
    public DateTime? ReturnDate { get; set; }
    public string? Notes { get; set; }
    public bool IsActive { get; set; }
}