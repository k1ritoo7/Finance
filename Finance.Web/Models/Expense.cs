namespace Finance.Web.Models;

public class Expense
{
    public Expense(string category, decimal amount)
    {
        Category = category;
        Amount = amount;
    }    
    
    public int Id { get; set; }
    public string Category { get; set; } 
    public decimal Amount { get; set; } 
    public DateTime Date { get; set; } =  DateTime.Today;
}


