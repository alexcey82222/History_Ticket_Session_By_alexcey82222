document.addEventListener("DOMContentLoaded", () => {
    let currentIndex = 0;
    let learnedTickets = JSON.parse(localStorage.getItem("mti_history_learned") || "[]");

    const ticketSelect = document.getElementById("ticketSelect");
    const ticketBadge = document.getElementById("ticketBadge");
    const ticketTitle = document.getElementById("ticketTitle");
    const questionsContainer = document.getElementById("questionsContainer");
    const learnedCount = document.getElementById("learnedCount");
    const totalCount = document.getElementById("totalCount");
    const progressFill = document.getElementById("progressFill");
    const markLearnedBtn = document.getElementById("markLearnedBtn");
    const themeToggle = document.getElementById("themeToggle");
    const mtiLogo = document.getElementById("mtiLogo");

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("mti_theme", theme);
        mtiLogo.src = theme === "dark" ? "assets/logo-mti-dark.png" : "assets/logo-mti-light.png";
        themeToggle.textContent = theme === "dark" ? "☀️ Светлая тема" : "🌙 Тёмная тема";
    }

    const savedTheme = localStorage.getItem("mti_theme") || "light";
    applyTheme(savedTheme);

    themeToggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "light" ? "dark" : "light");
    });

    function populateSelect() {
        ticketSelect.innerHTML = "";
        TICKETS_DATA.forEach((ticket, idx) => {
            const option = document.createElement("option");
            const isDone = learnedTickets.includes(ticket.id) ? "✓ " : "";
            option.value = idx;
            option.textContent = `${isDone}Билет ${ticket.id}. ${ticket.title}`;
            ticketSelect.appendChild(option);
        });
        ticketSelect.value = currentIndex;
    }

    function updateStats() {
        totalCount.textContent = TICKETS_DATA.length;
        learnedCount.textContent = learnedTickets.length;
        const percent = TICKETS_DATA.length ? Math.round((learnedTickets.length / TICKETS_DATA.length) * 100) : 0;
        progressFill.style.width = `${percent}%`;
    }

    function renderTicket(index) {
        currentIndex = index;
        const ticket = TICKETS_DATA[currentIndex];
        ticketSelect.value = currentIndex;

        ticketBadge.textContent = `Билет №${ticket.id}`;
        ticketTitle.textContent = ticket.title;

        const isLearned = learnedTickets.includes(ticket.id);
        markLearnedBtn.textContent = isLearned ? "✓ Выучено" : "Отметить как выученный";
        markLearnedBtn.className = isLearned ? "btn btn-success" : "btn btn-outline";

        questionsContainer.innerHTML = "";
        ticket.questions.forEach((q) => {
            const qDiv = document.createElement("div");
            qDiv.className = "question-item";

            const promptP = document.createElement("p");
            promptP.className = "question-prompt";
            promptP.textContent = q.prompt;

            const toggleBtn = document.createElement("button");
            toggleBtn.className = "btn btn-dark";
            toggleBtn.textContent = "Показать ответ";

            const answerDiv = document.createElement("div");
            answerDiv.className = "answer-box";
            answerDiv.textContent = q.answer;

            toggleBtn.addEventListener("click", () => {
                const isVisible = answerDiv.classList.toggle("visible");
                toggleBtn.textContent = isVisible ? "Скрыть ответ" : "Показать ответ";
            });

            qDiv.appendChild(promptP);
            qDiv.appendChild(toggleBtn);
            qDiv.appendChild(answerDiv);
            questionsContainer.appendChild(qDiv);
        });
    }

    ticketSelect.addEventListener("change", (e) => renderTicket(Number(e.target.value)));

    document.getElementById("prevBtn").addEventListener("click", () => {
        const nextIdx = (currentIndex - 1 + TICKETS_DATA.length) % TICKETS_DATA.length;
        renderTicket(nextIdx);
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
        const nextIdx = (currentIndex + 1) % TICKETS_DATA.length;
        renderTicket(nextIdx);
    });

    document.getElementById("randomBtn").addEventListener("click", () => {
        if (TICKETS_DATA.length <= 1) return;
        let randIdx;
        do {
            randIdx = Math.floor(Math.random() * TICKETS_DATA.length);
        } while (randIdx === currentIndex);
        renderTicket(randIdx);
    });

    document.getElementById("toggleAllAnswersBtn").addEventListener("click", () => {
        const boxes = document.querySelectorAll(".answer-box");
        const btns = document.querySelectorAll(".question-item .btn");
        const anyHidden = Array.from(boxes).some((b) => !b.classList.contains("visible"));
        boxes.forEach((b) => b.classList.toggle("visible", anyHidden));
        btns.forEach((btn) => (btn.textContent = anyHidden ? "Скрыть ответ" : "Показать ответ"));
    });

    markLearnedBtn.addEventListener("click", () => {
        const id = TICKETS_DATA[currentIndex].id;
        if (learnedTickets.includes(id)) {
            learnedTickets = learnedTickets.filter((item) => item !== id);
        } else {
            learnedTickets.push(id);
        }
        localStorage.setItem("mti_history_learned", JSON.stringify(learnedTickets));
        populateSelect();
        updateStats();
        renderTicket(currentIndex);
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
        learnedTickets = [];
        localStorage.removeItem("mti_history_learned");
        populateSelect();
        updateStats();
        renderTicket(currentIndex);
    });

    populateSelect();
    updateStats();
    renderTicket(0);
});
