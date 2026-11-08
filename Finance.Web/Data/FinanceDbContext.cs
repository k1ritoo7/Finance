using Finance.Web.Models;
using Microsoft.EntityFrameworkCore;

namespace Finance.Web.Data;

public class FinanceDbContext : DbContext
{
    public FinanceDbContext(DbContextOptions<FinanceDbContext> options) : base(options)
    {
        
    }

    public DbSet<Expense> Expenses => Set<Expense>();

}
