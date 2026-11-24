namespace Finance.Web.Models;

public class MonthlyIncome
{
    public int Id { get; set; }

    public int Year { get; set; }

    public int Month { get; set; }

    public int IncomeT { get; set; }

    public int IncomeE { get; set; }
}