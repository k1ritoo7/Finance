using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Formatters;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Finance.Web.Pages;
using Finance.Web.Models;

public class IndexModel : PageModel
{

    public decimal TotalExpenses { get; set; }
    public List<Expense> Expenses { get; set; } = new();
    
    
    public void OnGet()
    {
        var seznam = new List<Expense>
        {
        };

        TotalExpenses = seznam
            .Sum(e => e.Amount);

        Expenses = seznam;
    }

    public void OnPost(string category, decimal amount)
    {
        if (string.IsNullOrWhiteSpace(category))
        {
            Console.WriteLine("Neplatna kategorie");
            return;
        }
        else if (amount <= 0)
        {
            Console.WriteLine("Neplatna castka");
            return;
        }
        
        
        Console.WriteLine($"{category}: {amount}");
        var seznam = new List<Expense>{};
        seznam.Add(new Expense(category, amount));
        Expenses = seznam;
        
    }
    
    
}
