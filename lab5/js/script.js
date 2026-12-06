const API_URL = "http://127.0.0.1:8000";
const FIVE_MINUTES = 5 * 60 * 1000;

class ClimbRequest {
    constructor(data) {
        this.data = data;
    }

    printLog() {
        console.log("Заявка на тренировку");
        console.log("Имя:", this.data.name);
        console.log("Уровень:", this.data.level);
        console.log("Согласие:", this.data.agree ? "Да" : "Нет");
        console.log("________________________________________");
    }
}

// Таблица дисциплин
const tableBody = document.getElementById("disciplines-body");
const tableStatus = document.getElementById("table-status");

async function loadDisciplines() {
    if (!tableBody) return;

    try {
        const res = await fetch(`${API_URL}/disciplines`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const result = await res.json();
        const items = Array.isArray(result) ? result : result.data;

        tableBody.innerHTML = "";
        for (const item of items) {
            tableBody.innerHTML += `
                <tr>
                    <td class="col-left">${item.name}</td>
                    <td class="col-center">${item.height}</td>
                    <td class="col-center">${item.belay}</td>
                    <td class="col-right">${item.format}</td>
                </tr>
            `;
        }
        if (tableStatus) tableStatus.textContent = "";
    } catch (err) {
        if (tableStatus) tableStatus.textContent = "Ошибка загрузки таблицы";
    }
}

if (tableBody) {
    loadDisciplines();
    setInterval(loadDisciplines, FIVE_MINUTES);
}

// Форма записи
const form = document.getElementById("climb-form");

if (form) {
    const nameInput = document.getElementById("name");
    const levelInput = document.getElementById("level");
    const agreeInput = document.getElementById("agree");
    const nameHint = document.getElementById("name-hint");
    const agreeHint = document.getElementById("agree-hint");
    const formStatus = document.getElementById("form-status");

    function checkName() {
        const text = nameInput.value.trim();
        if (text.length < 2) {
            nameHint.textContent = "Введите имя (от 2 букв)";
            return false;
        }
        nameHint.textContent = "Ок";
        return true;
    }

    function checkAgree() {
        if (!agreeInput.checked) {
            agreeHint.textContent = "Нужно поставить галочку";
            return false;
        }
        agreeHint.textContent = "Ок";
        return true;
    }

    nameInput.addEventListener("input", checkName);
    agreeInput.addEventListener("change", checkAgree);

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!checkName() || !checkAgree()) {
            formStatus.textContent = "Проверьте поля формы";
            return;
        }

        const userData = {
            name: nameInput.value.trim(),
            level: levelInput.value,
            agree: agreeInput.checked
        };

        const request = new ClimbRequest(userData);
        request.printLog();

        try {
            const res = await fetch(`${API_URL}/requests`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(request.data)
            });

            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            formStatus.textContent = "Отправлено!";
            form.reset();
            nameHint.textContent = "";
            agreeHint.textContent = "";
        } catch (err) {
            formStatus.textContent = "Ошибка отправки";
        }
    });
}