// Finance: klientské ovládání formulářů a vizualizace dat z Razor Pages.
document.addEventListener("DOMContentLoaded", () => {
    const dashboard = document.getElementById("financeDashboard");
    if (!dashboard) return;

    const byId = id => document.getElementById(id);
    const money = new Intl.NumberFormat("cs-CZ", {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    const percentFormat = new Intl.NumberFormat("cs-CZ", {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    const formatMoney = value => `${money.format(value)} Kč`;
    const total = Number(dashboard.dataset.total);
    const incomeT = byId("incomeT");
    const incomeE = byId("incomeE");
    const totalIncome = byId("totalIncome");
    const totalSaved = byId("totalSaved");

    // Příjmy zatím nejsou odesílány na server.
    function calculateTotalIncome() {
        const income = (Number(incomeT.value) || 0) + (Number(incomeE.value) || 0);
        totalIncome.value = `${income.toLocaleString("cs-CZ", { maximumFractionDigits: 0 })} Kč`;
        // Prázdné nepovinné pole znamená nulový příjem.
        const ready = [incomeT, incomeE].every(input => input.validity.valid);
        const saved = income - total;
        totalSaved.textContent = ready ? `${saved > 0 ? "+" : saved < 0 ? "−" : ""}${formatMoney(Math.abs(saved))}` : "—";
        totalSaved.classList.toggle("positive", ready && saved > 0);
        totalSaved.classList.toggle("negative", ready && saved < 0);
    }
    incomeT.addEventListener("input", calculateTotalIncome);
    incomeE.addEventListener("input", calculateTotalIncome);
    calculateTotalIncome();

    // Vlastní šipky používají nativní stepUp/stepDown a respektují min, max a step.
    for (const input of dashboard.querySelectorAll('input[type="number"]')) {
        const wrapper = document.createElement("div");
        wrapper.className = "number-wrap";
        input.before(wrapper);
        wrapper.append(input);
        const controls = document.createElement("div");
        controls.className = "steppers";
        for (const up of [true, false]) {
            const button = document.createElement("button");
            button.type = "button";
            button.tabIndex = -1;
            button.setAttribute("aria-label", `${up ? "Zvýšit" : "Snížit"} hodnotu`);
            button.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${up ? "m3 10 5-5 5 5" : "m3 6 5 5 5-5"}"/></svg>`;
            button.addEventListener("click", () => {
                if (up) input.stepUp(); else input.stepDown();
                input.dispatchEvent(new Event("input", { bubbles: true }));
            });
            controls.append(button);
        }
        wrapper.append(controls);
    }

    // Vlastní dropdown: původní select zůstává zdrojem hodnoty pro POST.
    const select = byId("category");
    const control = byId("categoryControl");
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = "categoryTrigger";
    trigger.className = "select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "categoryOptions");
    trigger.setAttribute("aria-labelledby", "categoryCaption categoryLabel");
    trigger.innerHTML = '<span id="categoryLabel"></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>';
    const options = document.createElement("div");
    options.id = "categoryOptions";
    options.className = "select-options";
    options.setAttribute("role", "listbox");
    options.setAttribute("aria-labelledby", "categoryCaption");
    options.hidden = true;
    control.append(trigger, options);
    const optionElements = Array.from(select.options, (option, index) => {
        const item = document.createElement("div");
        item.className = "select-option";
        item.setAttribute("role", "option");
        item.tabIndex = -1;
        item.textContent = option.text;
        item.addEventListener("click", () => {
            select.selectedIndex = index;
            select.dispatchEvent(new Event("change", { bubbles: true }));
            closeCategory(true);
        });
        options.append(item);
        return item;
    });
    function syncCategory() {
        byId("categoryLabel").textContent = select.selectedOptions[0]?.text ?? "Vyber kategorii";
        optionElements.forEach((item, index) => item.setAttribute("aria-selected", String(index === select.selectedIndex)));
    }
    function closeCategory(focus = false) {
        options.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        if (focus) trigger.focus();
    }
    function openCategory() {
        options.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        optionElements[Math.max(0, select.selectedIndex)]?.focus();
    }
    select.addEventListener("change", syncCategory);
    trigger.addEventListener("click", () => options.hidden ? openCategory() : closeCategory(true));
    trigger.addEventListener("keydown", event => {
        if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            openCategory();
        }
    });
    options.addEventListener("keydown", event => {
        let index = optionElements.indexOf(document.activeElement);
        if (event.key === "Escape") {
            event.preventDefault();
            closeCategory(true);
        } else if (event.key === "Tab") {
            closeCategory(true);
        } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const count = optionElements.length;
            index = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
            optionElements[index]?.focus();
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            optionElements[index]?.click();
        }
    });
    document.addEventListener("pointerdown", event => {
        if (!control.contains(event.target)) closeCategory();
    });
    control.addEventListener("focusout", event => {
        if (!control.contains(event.relatedTarget)) closeCategory();
    });
    byId("expense-form").addEventListener("reset", () => requestAnimationFrame(() => {
        syncCategory();
        closeCategory();
    }));
    syncCategory();
    select.hidden = true;
    byId("categoryCaption").htmlFor = trigger.id;

    // Razor předává skutečné součty přes data-* atributy, nikoli ukázková data.
    const categories = Array.from(dashboard.querySelectorAll(".category-row[data-amount]"), row => ({
        label: row.dataset.label,
        amount: Number(row.dataset.amount),
        color: row.dataset.color
    }));
    const chartSum = categories.reduce((sum, category) => sum + category.amount, 0);
    const percentage = amount => `${percentFormat.format(chartSum > 0 ? amount / chartSum * 100 : 0)} %`;
    const legend = byId("legend");
    const centerLabel = byId("chartCenterLabel");
    const centerValue = byId("chartCenterValue");
    const centerDetail = byId("chartCenterDetail");
    const canvas = byId("expenseChart");
    let chart = null;
    let activeIndex = null;
    const legendRows = [];

    function showDetail(index) {
        if (index === activeIndex) return;
        activeIndex = index;
        const category = index === null ? null : categories[index];
        centerLabel.textContent = category ? category.label : "Celkové výdaje";
        centerValue.textContent = formatMoney(category ? category.amount : chartSum);
        centerDetail.textContent = category ? percentage(category.amount) : chartSum > 0 ? "100 %" : "0 %";
        legendRows.forEach((row, i) => row.classList.toggle("active", i === index));
        if (chart) chart.update("none");
    }
    categories.forEach((category, index) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "legend-row";
        row.title = formatMoney(category.amount);
        const dot = document.createElement("i");
        dot.className = "dot";
        dot.style.background = category.color;
        dot.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = category.label;
        const share = document.createElement("span");
        share.className = "percentage";
        share.textContent = percentage(category.amount);
        row.append(dot, label, share);
        row.addEventListener("pointerenter", () => showDetail(index));
        row.addEventListener("pointerleave", () => showDetail(null));
        row.addEventListener("focus", () => showDetail(index));
        row.addEventListener("blur", () => showDetail(null));
        row.addEventListener("click", () => showDetail(index));
        legend.append(row);
        legendRows.push(row);
    });

    if (typeof Chart === "undefined") return;
    const empty = chartSum <= 0;
    // Při nulových výdajích vykreslíme pouze neutrální prstenec.
    chart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: empty ? ["Bez výdajů"] : categories.map(category => category.label),
            datasets: [{
                data: empty ? [1] : categories.map(category => category.amount),
                backgroundColor: context => {
                    if (empty) return "#ffffff0d";
                    const color = categories[context.dataIndex]?.color ?? "#8793aa";
                    return activeIndex !== null && activeIndex !== context.dataIndex ? color + "70" : color;
                },
                borderWidth: 0,
                spacing: !empty && categories.filter(category => category.amount > 0).length > 1 ? 3 : 0,
                offset: context => !empty && activeIndex === context.dataIndex ? 5 : 0,
                hoverOffset: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "75%",
            layout: { padding: 12 },
            animation: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? false : { duration: 450 },
            plugins: {
                legend: { display: false },
                tooltip: {
                    enabled: !empty,
                    displayColors: false,
                    backgroundColor: "#101c2e",
                    borderColor: "#405678",
                    borderWidth: 1,
                    padding: 10,
                    callbacks: { label: context => `${formatMoney(context.parsed)} · ${percentage(context.parsed)}` }
                }
            },
            onHover: (_, elements) => showDetail(!empty && elements.length ? elements[0].index : null)
        }
    });
    canvas.addEventListener("pointerleave", () => showDetail(null));
});
