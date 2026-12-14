const routes = [
    { id: "pond", name: "Pond Loop", difficulty: "Easy", distance: 1.2, minutes: 20, description: "A flat loop past the pond and its viewing bench." },
    { id: "garden", name: "Garden Path", difficulty: "Easy", distance: 1.8, minutes: 30, description: "Follow the flower beds and rest in the shade by the gate." },
    { id: "woodland", name: "Woodland Walk", difficulty: "Moderate", distance: 3.1, minutes: 50, description: "A shaded route with uneven ground and a few gradual climbs." },
    { id: "creek", name: "Creek Crossing", difficulty: "Moderate", distance: 3.6, minutes: 65, description: "A winding path beside the creek with a footbridge halfway through." },
    { id: "ridge", name: "Ridge View", difficulty: "Challenging", distance: 5.4, minutes: 105, description: "A steep climb to an open viewpoint followed by a rocky descent." },
    { id: "hill", name: "Hill Circuit", difficulty: "Challenging", distance: 6.2, minutes: 125, description: "A longer circuit with two climbs and an exposed final section." }
];

const storageKey = "trail-day-plans";
const routeSearch = document.querySelector("#route-search");
const difficulty = document.querySelector("#difficulty");
const routeCount = document.querySelector("#route-count");
const routeList = document.querySelector("#route-list");
const planList = document.querySelector("#plan-list");
const planSummary = document.querySelector("#plan-summary");
const emptyPlan = document.querySelector("#empty-plan");
const form = document.querySelector("#plan-form");
const formTitle = document.querySelector("#form-title");
const walkDate = document.querySelector("#walk-date");
const walkNote = document.querySelector("#walk-note");
const cancelButton = document.querySelector("#cancel");
const message = document.querySelector("#message");

let plans = readPlans();
let activeRouteId = null;
let editingPlanId = null;
let returnFocus = null;

function readPlans() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function savePlans(text) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(plans));
    } catch {
        text += " Browser storage is unavailable, so changes will be lost after reload.";
    }
    message.textContent = text;
    renderPlan();
}

function makeElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

function makeButton(text, action, id, label, className) {
    const button = makeElement("button", text, className);
    button.type = "button";
    button.dataset.action = action;
    button.dataset.id = id;
    button.setAttribute("aria-label", label);
    return button;
}

function renderRoutes() {
    const query = routeSearch.value.trim().toLowerCase();
    const visible = routes.filter(route => {
        const matchesText = (route.name + " " + route.description).toLowerCase().includes(query);
        return matchesText && (!difficulty.value || route.difficulty === difficulty.value);
    });

    routeCount.textContent = visible.length + (visible.length === 1 ? " route found" : " routes found");
    routeList.replaceChildren();

    for (const route of visible) {
        const card = makeElement("article", "", "route-card");
        card.append(
            makeElement("h3", route.name),
            makeElement("p", route.difficulty + " · " + route.distance + " km · " + route.minutes + " min", "subtle"),
            makeElement("p", route.description),
            makeButton("Plan walk", "add", route.id, "Plan a walk on " + route.name)
        );
        routeList.append(card);
    }
}

function renderPlan() {
    planList.replaceChildren();
    emptyPlan.hidden = plans.length > 0;
    const sorted = [...plans].sort((first, second) => first.date.localeCompare(second.date));
    let minutes = 0;

    for (const plan of sorted) {
        const route = routes.find(candidate => candidate.id === plan.routeId);
        if (!route) continue;

        minutes += route.minutes;
        const row = makeElement("li", "", "plan-entry");
        const details = makeElement("div", "");
        const formattedDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
        details.append(
            makeElement("h3", route.name),
            makeElement("p", formattedDate.format(new Date(plan.date)) + " · " + route.minutes + " min", "subtle")
        );
        if (plan.note) details.append(makeElement("p", plan.note));

        const actions = makeElement("div", "", "actions");
        actions.append(
            makeButton("Edit", "edit", plan.id, "Edit " + route.name, "secondary"),
            makeButton("Remove", "remove", plan.id, "Remove " + route.name, "secondary")
        );
        row.append(details, actions);
        planList.append(row);
    }

    planSummary.textContent = plans.length + (plans.length === 1 ? " walk planned" : " walks planned");
    if (minutes) planSummary.textContent += " · " + minutes + " min total";
}

function openForm(route, plan, trigger) {
    activeRouteId = route.id;
    editingPlanId = plan ? plan.id : null;
    returnFocus = trigger;
    formTitle.textContent = (plan ? "Edit " : "Schedule ") + route.name;
    walkDate.value = plan ? plan.date : "";
    walkNote.value = plan ? plan.note : "";
    walkDate.setCustomValidity("");
    message.textContent = "";
    form.hidden = false;
    walkDate.focus();
}

function closeForm() {
    form.hidden = true;
    activeRouteId = null;
    editingPlanId = null;
}

routeSearch.addEventListener("input", renderRoutes);
difficulty.addEventListener("change", renderRoutes);
walkDate.addEventListener("input", () => walkDate.setCustomValidity(""));

routeList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const route = routes.find(candidate => candidate.id === button.dataset.id);
    openForm(route, null, button);
});

planList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const plan = plans.find(candidate => candidate.id === button.dataset.id);
    const route = routes.find(candidate => candidate.id === plan.routeId);

    if (button.dataset.action === "edit") {
        openForm(route, plan, button);
    } else {
        if (editingPlanId === plan.id) closeForm();
        plans = plans.filter(candidate => candidate.id !== plan.id);
        savePlans("Walk removed.");
        routeSearch.focus();
    }
});

form.addEventListener("submit", event => {
    event.preventDefault();
    const duplicate = plans.some(plan => {
        return plan.id !== editingPlanId && plan.routeId === activeRouteId && plan.date === walkDate.value;
    });

    if (duplicate) {
        walkDate.setCustomValidity("This route is already planned for that date.");
        walkDate.reportValidity();
        return;
    }

    const updated = {
        id: editingPlanId || crypto.randomUUID(),
        routeId: activeRouteId,
        date: walkDate.value,
        note: walkNote.value.trim()
    };

    const editing = Boolean(editingPlanId);
    plans = editing ? plans.map(plan => plan.id === updated.id ? updated : plan) : [...plans, updated];
    closeForm();
    savePlans(editing ? "Walk updated." : "Walk added to your plan.");
    const editButton = Array.from(planList.querySelectorAll('[data-action="edit"]'))
        .find(button => button.dataset.id === updated.id);
    editButton.focus();
});

cancelButton.addEventListener("click", () => {
    closeForm();
    message.textContent = "Changes cancelled.";
    (returnFocus?.isConnected ? returnFocus : routeSearch).focus();
});

renderRoutes();
renderPlan();
