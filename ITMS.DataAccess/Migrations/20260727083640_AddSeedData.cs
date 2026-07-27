using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ITMS.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddSeedData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "AssetBrands",
                columns: new[] { "Id", "CreatedByUserId", "CreatedDate", "IsDeleted", "Name", "UpdatedByUserId", "UpdatedDate" },
                values: new object[] { 1, null, new DateTime(2026, 7, 27, 8, 36, 40, 479, DateTimeKind.Utc).AddTicks(9444), false, "Dell", null, null });

            migrationBuilder.InsertData(
                table: "AssetCategories",
                columns: new[] { "Id", "CreatedByUserId", "CreatedDate", "Description", "IsDeleted", "Name", "UpdatedByUserId", "UpdatedDate" },
                values: new object[] { 1, null, new DateTime(2026, 7, 27, 8, 36, 40, 479, DateTimeKind.Utc).AddTicks(9573), "Laptop & Desktop", false, "Bilgisayar", null, null });

            migrationBuilder.InsertData(
                table: "AssetModels",
                columns: new[] { "Id", "BrandId", "CreatedByUserId", "CreatedDate", "IsDeleted", "Name", "UpdatedByUserId", "UpdatedDate" },
                values: new object[] { 1, 1, null, new DateTime(2026, 7, 27, 8, 36, 40, 479, DateTimeKind.Utc).AddTicks(9588), false, "Latitude 5520", null, null });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AssetCategories",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "AssetModels",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "AssetBrands",
                keyColumn: "Id",
                keyValue: 1);
        }
    }
}
