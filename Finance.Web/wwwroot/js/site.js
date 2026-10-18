// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

const expenses = [
    { category: "Auto", amount: 1000 },
    { category: "Potraviny", amount: 1500 },
    { category: "Bydlení", amount: 5000 }
]

const categories = expenses.map(e => e.category)
const amounts = expenses.map(e => e.amount)

console.log(amounts)
console.log(categories)

const config = {
    type: "pie",
    data: {
        labels: categories,
        datasets: [
            {
                label: "Výdaje",
                data: amounts
            }
        ]
    },
    
    options: {
        plugins: {
            legend: {
                position: "bottom",
                title: {
                    display: true,
                    text: "",
                    padding: {
                        top: 30,
                        bottom: 0
                    }
                }
            }
        }
    }
};

const canvas = document.getElementById("expenseChart")

if (canvas) {
    const chart = new Chart(canvas, config);
}