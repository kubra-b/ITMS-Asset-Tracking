using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Business.DTOs.Assignment;

namespace ITMS.Business.Abstract;

public interface IAssetAssignmentService
{
    Task<List<AssignmentListDto>> GetAllAsync();
    Task AssignAssetAsync(CreateAssignmentDto dto);
    Task ReturnAssetAsync(int assignmentId);
    Task DeleteAsync(int id);
    Task UpdateAsync(int id, CreateAssignmentDto dto);
}