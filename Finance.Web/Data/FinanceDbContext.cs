using Finance.Web.Models;
using Microsoft.EntityFrameworkCore;

namespace Finance.Web.Data;

public class FinanceDbContext : DbContext
{
    public FinanceDbContext(DbContextOptions<FinanceDbContext> options) : base(options)
    {
        
    }

    public DbSet<Expense> Expenses => Set<Expense>();
    
    public DbSet<MonthlyIncome> MonthlyIncomes => Set<MonthlyIncome>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<MonthlyIncome>()
            .HasIndex(income => new { income.Year, income.Month })
            .IsUnique();
    }
    
    
}
