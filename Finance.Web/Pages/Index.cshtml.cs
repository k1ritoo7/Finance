using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Formatters;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Finance.Web.Models;
using Finance.Web.Data;
using Microsoft.EntityFrameworkCore;
using System.Globalization;


namespace Finance.Web.Pages;


public class IndexModel : PageModel
{
    private readonly FinanceDbContext _context;

    public List<Expense> ExpensesList { get; set; } = [];

    public IndexModel(FinanceDbContext context)
    {
        _context = context;
        
    }

    public IReadOnlyDictionary<string, string> Categories { get; } =
        new Dictionary<string, string>
        {
            ["Bydleni"] = "Bydlení",
            ["Auto"] = "Auto",
            ["Potraviny"] = "Potraviny",
            ["Jidlo"] = "Jídlo",
            ["Hygiena"] = "Hygiena a lékárna",
            ["Zabava"] = "Zábava",
            ["Kocky"] = "Kočky",
            ["Ostatni"] = "Ostatní",
            ["Investice"] = "Investice"
        };


    public decimal TotalExpenses => ExpensesList.Sum(expense => expense.Amount);
    
    
    public async Task OnGetAsync()
    {
        ExpensesList = await _context.Expenses
            .OrderByDescending(expense => expense.Date)
            .ThenByDescending(expense => expense.Id)
            .ToListAsync();
    }

    public async Task<IActionResult> OnPostAsync(
        string? category,
        string? amount)
    {
        if (string.IsNullOrWhiteSpace(category) ||
            !decimal.TryParse(
                amount,
                NumberStyles.AllowDecimalPoint,
                CultureInfo.InvariantCulture,
                out decimal parsedAmount) ||
            parsedAmount <= 1)
        {
            TempData["Error"] = "Neplatná kategorie nebo částka.";
            return RedirectToPage();
        }

        var expense = new Expense(category, parsedAmount);

        _context.Expenses.Add(expense);

        await _context.SaveChangesAsync();

        return RedirectToPage();
    }
} 
