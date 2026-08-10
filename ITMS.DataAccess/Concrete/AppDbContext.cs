using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ITMS.Entities.Concrete;
using Microsoft.EntityFrameworkCore;

namespace ITMS.DataAccess.Concrete;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // DbSets (Tablo Karşılıkları)
    public DbSet<Role> Roles { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Department> Departments { get; set; }
    public DbSet<Employee> Employees { get; set; }
    public DbSet<AssetCategory> AssetCategories { get; set; }
    public DbSet<AssetBrand> AssetBrands { get; set; }
    public DbSet<AssetModel> AssetModels { get; set; }
    public DbSet<Asset> Assets { get; set; }
    public DbSet<AssetAssignment> AssetAssignments { get; set; }
    public DbSet<FaultReport> FaultReports { get; set; }
    public DbSet<MaintenanceRecord> MaintenanceRecords { get; set; }
    public DbSet<ActivityLog> ActivityLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Soft Delete Filtresi (IsDeleted == true olanlar sorgulara gelmez)
        modelBuilder.Entity<Role>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<User>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Department>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Employee>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<AssetCategory>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<AssetBrand>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<AssetModel>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Asset>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<AssetAssignment>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<FaultReport>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<MaintenanceRecord>().HasQueryFilter(e => !e.IsDeleted);

        // Çakışan İlişkiler İçin Delete Behavior Ayarı (Cascade Delete Engelleyici)
        modelBuilder.Entity<AssetAssignment>()
            .HasOne(a => a.AssignedByUser)
            .WithMany()
            .HasForeignKey(a => a.AssignedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<AssetAssignment>()
            .HasOne(a => a.ReturnedByUser)
            .WithMany()
            .HasForeignKey(a => a.ReturnedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Currency / Decimal Hassasiyeti Ayarı
        modelBuilder.Entity<Asset>()
            .Property(a => a.Cost)
            .HasPrecision(18, 2);

        modelBuilder.Entity<MaintenanceRecord>()
            .Property(m => m.Cost)
            .HasPrecision(18, 2);

        // Multi-cascade yolunu engellemek için DeleteBehavior.Restrict yapıyoruz
        modelBuilder.Entity<Asset>()
            .HasOne(a => a.Brand)
            .WithMany(b => b.Assets)
            .HasForeignKey(a => a.BrandId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Asset>()
            .HasOne(a => a.Model)
            .WithMany(m => m.Assets)
            .HasForeignKey(a => a.ModelId)
            .OnDelete(DeleteBehavior.Restrict);

        // Varsayılan Test Verileri (Seed Data)
        //modelBuilder.Entity<AssetBrand>().HasData(
          //  new AssetBrand { Id = 1, Name = "Dell", IsDeleted = false, CreatedDate = DateTime.UtcNow }
       // );

        modelBuilder.Entity<AssetCategory>().HasData(
            new AssetCategory { Id = 1, Name = "Bilgisayar", Description = "Laptop & Desktop", IsDeleted = false, CreatedDate = DateTime.UtcNow }
        );

        modelBuilder.Entity<AssetModel>().HasData(
            new AssetModel { Id = 1, Name = "Latitude 5520", BrandId = 1, IsDeleted = false, CreatedDate = DateTime.UtcNow }
        );
    }
}