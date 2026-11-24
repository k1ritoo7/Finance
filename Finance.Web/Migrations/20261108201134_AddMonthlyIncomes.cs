using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Finance.Web.Migrations
{
    /// <inheritdoc />
    public partial class AddMonthlyIncomes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "MonthlyIncomes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Year = table.Column<int>(type: "INTEGER", nullable: false),
                    Month = table.Column<int>(type: "INTEGER", nullable: false),
                    IncomeT = table.Column<int>(type: "INTEGER", nullable: false),
                    IncomeE = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MonthlyIncomes", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_MonthlyIncomes_Year_Month",
                table: "MonthlyIncomes",
                columns: new[] { "Year", "Month" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MonthlyIncomes");
        }
    }
}
