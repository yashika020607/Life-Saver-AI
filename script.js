let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function addTask() {

    const taskName = document.getElementById("taskName").value;
    const deadline = document.getElementById("deadline").value;
    const hours = document.getElementById("hours").value;
    const category = document.getElementById("category").value;

    if (!taskName || !deadline || !hours) {
        alert("Please fill all fields");
        return;
    }

    const task = {
    name: taskName,
    deadline: deadline,
    hours: hours,
    category: category,
    completed: false
    };

    tasks.push(task);

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

    renderTasks();

    document.getElementById("taskName").value = "";
    document.getElementById("deadline").value = "";
    document.getElementById("hours").value = "";
}

function renderTasks() {

    const taskList = document.getElementById("taskList");

    taskList.innerHTML = "";

    tasks.forEach((task, index) => {

        const li = document.createElement("li");

        const today = new Date();
        const dueDate = new Date(task.deadline);

        const daysLeft =
            Math.ceil(
                (dueDate - today) /
                (1000 * 60 * 60 * 24)
            );

        let priority;

        if (daysLeft <= 2) {
            priority = "🔴 HIGH";
        }
        else if (daysLeft <= 7) {
            priority = "🟡 MEDIUM";
        }
        else {
            priority = "🟢 LOW";
        }

        li.innerHTML = `
            ${priority} | ${task.category} | ${task.name} | Deadline: ${task.deadline} | Hours: ${task.hours}
            ${task.completed ? "✅ Completed" : `
            <button onclick="completeTask(${index})">
                ✅ Complete
            </button>`}
        `;

        taskList.appendChild(li);

    });

    updateProgress();
updateRiskAnalysis();
}

document
    .getElementById("generatePlan")
    .addEventListener("click", generateAIPlan);

function generateAIPlan() {

    let plan = "📌 SMART PRODUCTIVITY PLAN\n\n";

    const sortedTasks = [...tasks].sort(
        (a, b) => new Date(a.deadline) - new Date(b.deadline)
    );

    sortedTasks.forEach((task, index) => {

        let priority = "";

        const daysLeft =
            Math.ceil(
                (new Date(task.deadline) - new Date()) /
                (1000 * 60 * 60 * 24)
            );

        if (daysLeft <= 2)
            priority = "🔴 HIGH";
        else if (daysLeft <= 7)
            priority = "🟡 MEDIUM";
        else
            priority = "🟢 LOW";

        plan += `${index + 1}. ${task.name}\n`;
        plan += `Category: ${task.category}\n`;
        plan += `Priority: ${priority}\n`;
        plan += `Hours Needed: ${task.hours}\n`;
        plan += `Deadline: ${task.deadline}\n\n`;
    });

    plan += "\n💡 RECOMMENDATIONS\n";
    plan += "• Start high-priority tasks first.\n";
    plan += "• Reserve buffer time before deadlines.\n";
    plan += "• Use 45-minute focus sessions.\n";
    plan += "• Review progress daily.\n";

    document.getElementById("aiOutput").innerText = plan;
    generateDailySchedule();
}

function completeTask(index) {

    tasks[index].completed = true;

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

    renderTasks();
}

function updateProgress() {

    const completedTasks =
        tasks.filter(task => task.completed).length;

    const percentage =
        Math.round(
            (completedTasks / tasks.length) * 100
        ) || 0;

    document.getElementById("progress").innerText =
        `${percentage}% Completed`;

    updateProductivityScore();
}

renderTasks();
updateProductivityScore();
updateRiskAnalysis();

function updateProductivityScore() {

    const completedTasks =
        tasks.filter(task => task.completed).length;

    const totalTasks = tasks.length;

    let score = 0;

    if (totalTasks > 0) {

        score =
            Math.round(
                (completedTasks / totalTasks) * 100
            );
    }

    document.getElementById("score").innerText =
        `Productivity Score: ${score}/100`;
}

function updateRiskAnalysis() {

    let riskText = "";

    tasks.forEach(task => {

        if (task.completed) return;

        const daysLeft =
            Math.ceil(
                (new Date(task.deadline) - new Date()) /
                (1000 * 60 * 60 * 24)
            );

        let risk = "";

        if (daysLeft <= 2 && task.hours >= 4) {

            risk =
                `🚨 HIGH RISK: ${task.name}
Only ${daysLeft} day(s) left with ${task.hours} hour(s) of work remaining.\n\n`;

        }

        else if (daysLeft <= 7) {

            risk =
                `⚠️ MEDIUM RISK: ${task.name}
${daysLeft} day(s) remaining.\n\n`;

        }

        else {

            risk =
                `✅ LOW RISK: ${task.name}
On track.\n\n`;

        }

        riskText += risk;

    });

    document.getElementById("riskOutput").innerText =
        riskText || "No risks detected.";
}

function generateDailySchedule() {

    let schedule = "📅 TODAY'S SCHEDULE\n\n";

    let currentHour = 9;

    const sortedTasks = [...tasks]
        .filter(task => !task.completed)
        .sort(
            (a, b) =>
            new Date(a.deadline) -
            new Date(b.deadline)
        );

    sortedTasks.forEach(task => {

        let taskHours = parseInt(task.hours);

        while (taskHours > 0) {

            // End of work day
            if (currentHour >= 18) {

                schedule +=
                    "\n🌙 Continue Remaining Tasks Tomorrow\n\n";

                currentHour = 9;
            }

            // Lunch break
            if (currentHour === 13) {

                schedule +=
                    "🍽️ 1:00 PM - 2:00 PM | Lunch Break\n\n";

                currentHour = 14;
            }

            let start =
                currentHour > 12
                    ? (currentHour - 12) + ":00 PM"
                    : currentHour + ":00 AM";

            let endHour = currentHour + 1;

            let end =
                endHour > 12
                    ? (endHour - 12) + ":00 PM"
                    : endHour + ":00 AM";

            schedule +=
                `${start} - ${end}\n`;

            schedule +=
                `${task.category} | ${task.name}\n\n`;

            currentHour++;
            taskHours--;
        }

    });

    document.getElementById(
        "scheduleOutput"
    ).innerText = schedule;
}

function resetAllTasks() {

    const confirmReset =
        confirm(
            "Are you sure you want to start a new session? All tasks will be removed."
        );

    if (!confirmReset) {
        return;
    }

    tasks = [];

    localStorage.removeItem("tasks");

    document.getElementById("taskList").innerHTML = "";

    document.getElementById("aiOutput").innerText = "";

    document.getElementById("riskOutput").innerText =
        "No risks detected.";

    document.getElementById("scheduleOutput").innerText =
        "Generate a plan to see your schedule.";

    document.getElementById("progress").innerText =
        "0% Completed";

    document.getElementById("score").innerText =
        "Productivity Score: 0/100";
}