// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

const expenses = []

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

document.addEventListener("DOMContentLoaded", () => {

    const incomeT = document.getElementById("incomeT");
    const incomeE = document.getElementById("incomeE");
    const totalIncome = document.getElementById("totalIncome");

    function calculateTotalIncome() {

        const amountT = Number(incomeT.value) || 0;
        const amountE = Number(incomeE.value) || 0;

        const total = amountT + amountE;

        totalIncome.value = total.toLocaleString("cs-CZ", {
            maximumFractionDigits: 0
        })
    }

    incomeT.addEventListener("input", calculateTotalIncome);
    incomeE.addEventListener("input", calculateTotalIncome);

    calculateTotalIncome();
});