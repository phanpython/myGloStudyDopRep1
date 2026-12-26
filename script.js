const workers = [];
const STORAGE_KEY = "workers-app-workers";

class Worker {
  static _seq = 0;

  constructor(data) {
    this.id = data.id;
    this.firstName = data.firstName;
    this.lastName = data.lastName;
    this.age = data.age;
    this.position = data.position;
    this.organization = data.organization;
    this.hasChildren = data.hasChildren;
    this.hireDate = data.hireDate;
  }

  static nextId() {
    Worker._seq = (Worker._seq || 0) + 1;
    return "w" + Date.now().toString(36) + "-" + Worker._seq;
  }

  static fromPlainObject(obj) {
    if (!obj || typeof obj !== "object") return null;
    switch (obj.className) {
      case "Locksmith":
        return new Locksmith(obj);
      case "Driver":
        return new Driver(obj);
      default:
        return null;
    }
  }

  get id() {
    return this._id;
  }
  set id(value) {
    const v = value || Worker.nextId();
    if (typeof v !== "string") throw new Error("Некорректный идентификатор");
    this._id = v;
  }

  get firstName() {
    return this._firstName;
  }
  set firstName(value) {
    if (typeof value !== "string" || value.trim().length < 2) {
      throw new Error("Имя должно содержать минимум 2 символа");
    }
    this._firstName = value.trim();
  }

  get lastName() {
    return this._lastName;
  }
  set lastName(value) {
    if (typeof value !== "string" || value.trim().length < 2) {
      throw new Error("Фамилия должна содержать минимум 2 символа");
    }
    this._lastName = value.trim();
  }

  get age() {
    return this._age;
  }
  set age(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 16 || n > 100) {
      throw new Error("Возраст должен быть целым числом от 16 до 100");
    }
    this._age = n;
  }

  get position() {
    return this._position;
  }
  set position(value) {
    if (typeof value !== "string" || !value.trim())
      throw new Error("Не задана должность");
    this._position = value.trim();
  }

  get organization() {
    return this._organization;
  }
  set organization(value) {
    if (typeof value !== "string" || !value.trim())
      throw new Error("Не задана организация");
    this._organization = value.trim();
  }

  get hasChildren() {
    return this._hasChildren;
  }
  set hasChildren(value) {
    if (typeof value !== "boolean")
      throw new Error("Поле «наличие детей» должно быть логическим");
    this._hasChildren = value;
  }

  get hireDate() {
    return this._hireDate;
  }
  set hireDate(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) {
      throw new Error("Некорректная дата принятия на работу");
    }
    this._hireDate = d;
  }

  get fullName() {
    return this.lastName + " " + this.firstName;
  }

  get className() {
    return "Работник";
  }

  getInfo() {
    return (
      this.className +
      ": " +
      this.fullName +
      ", " +
      this.age +
      " лет, должность «" +
      this.position +
      "», организация «" +
      this.organization +
      "», принят на работу " +
      formatDate(this.hireDate) +
      ", детей: " +
      (this.hasChildren ? "есть" : "нет")
    );
  }

  toPlainObject() {
    return {
      className: this.constructor.name,
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      age: this.age,
      position: this.position,
      organization: this.organization,
      hasChildren: this.hasChildren,
      hireDate: this.hireDate.toISOString().slice(0, 10),
    };
  }

  remove() {
    const index = workers.findIndex((w) => w.id === this.id);
    if (index !== -1) {
      workers.splice(index, 1);
      return true;
    }
    return false;
  }
}

class Locksmith extends Worker {
  constructor(data) {
    super(data);
    this.grade = data.grade;
    this.specialty = data.specialty;
  }

  get grade() {
    return this._grade;
  }
  set grade(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 6) {
      throw new Error("Разряд должен быть целым числом от 1 до 6");
    }
    this._grade = n;
  }

  get specialty() {
    return this._specialty;
  }
  set specialty(value) {
    if (typeof value !== "string" || !value.trim())
      throw new Error("Не задана специализация слесаря");
    this._specialty = value.trim();
  }

  get className() {
    return "Слесарь";
  }

  getExtraInfo() {
    return "Разряд: " + this.grade + " · Специализация: " + this.specialty;
  }

  toPlainObject() {
    return Object.assign(super.toPlainObject(), {
      grade: this.grade,
      specialty: this.specialty,
    });
  }
}

class Driver extends Worker {
  constructor(data) {
    super(data);
    this.licenseCategory = data.licenseCategory;
    this.experience = data.experience;
  }

  get licenseCategory() {
    return this._licenseCategory;
  }
  set licenseCategory(value) {
    const allowed = ["A", "B", "C", "D", "CE", "DE"];
    if (!allowed.includes(value)) {
      throw new Error(
        "Категория прав должна быть одной из: " + allowed.join(", "),
      );
    }
    this._licenseCategory = value;
  }

  get experience() {
    return this._experience;
  }
  set experience(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0 || n > 70) {
      throw new Error("Стаж вождения должен быть целым числом от 0 до 70");
    }
    this._experience = n;
  }

  get className() {
    return "Водитель";
  }

  getExtraInfo() {
    return (
      "Категория прав: " +
      this.licenseCategory +
      " · Стаж: " +
      this.experience +
      " лет"
    );
  }

  toPlainObject() {
    return Object.assign(super.toPlainObject(), {
      licenseCategory: this.licenseCategory,
      experience: this.experience,
    });
  }
}

function formatDate(d) {
  return d.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(workers.map((w) => w.toPlainObject())),
    );
  } catch (err) {
    console.error("Не удалось сохранить данные в localStorage:", err);
  }
}

function restore() {
  let raw = [];
  try {
    raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (err) {
    raw = [];
  }
  if (!Array.isArray(raw)) raw = [];
  raw.forEach((item) => {
    try {
      const worker = Worker.fromPlainObject(item);
      if (worker) workers.push(worker);
    } catch (err) {
      console.warn("Пропущена некорректная запись в хранилище:", err.message);
    }
  });
}

function renderTable() {
  const tbody = document.querySelector("#workersTable tbody");
  tbody.innerHTML = "";

  if (workers.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 13;
    td.className = "empty-cell";
    td.textContent = "Пока нет ни одного работника — заполните форму выше.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  workers.forEach((worker) => {
    const tr = document.createElement("tr");
    tr.dataset.id = worker.id;

    const values = [
      worker.className,
      worker.lastName,
      worker.firstName,
      String(worker.age),
      worker.position,
      worker.organization,
      worker.hasChildren ? "да" : "нет",
      formatDate(worker.hireDate),
      worker instanceof Locksmith ? String(worker.grade) : "—",
      worker instanceof Locksmith ? worker.specialty : "—",
      worker instanceof Driver ? worker.licenseCategory : "—",
      worker instanceof Driver ? String(worker.experience) : "—",
    ];

    values.forEach((v) => {
      const td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    });

    const tdAction = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-delete";
    btn.dataset.action = "remove";
    btn.dataset.id = worker.id;
    btn.textContent = "Удалить";
    tdAction.appendChild(btn);
    tr.appendChild(tdAction);

    tbody.appendChild(tr);
  });

  document.querySelectorAll(".workers-count").forEach((el) => {
    el.textContent = String(workers.length);
  });
}

function showError(message) {
  const box = document.getElementById("formError");
  box.textContent = message;
  box.classList.add("visible");
}

function hideError() {
  document.getElementById("formError").classList.remove("visible");
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

const form = document.getElementById("workerForm");
const classSelect = document.getElementById("classSelect");
const fieldsets = {
  Locksmith: document.getElementById("locksmithFields"),
  Driver: document.getElementById("driverFields"),
};

function updateExtrasVisibility() {
  Object.entries(fieldsets).forEach(([key, fs]) => {
    fs.hidden = key !== classSelect.value;
    fs.disabled = key !== classSelect.value;
  });
}

function collectFormData() {
  return {
    firstName: form.elements.firstName.value,
    lastName: form.elements.lastName.value,
    age: Number(form.elements.age.value),
    position: form.elements.position.value,
    organization: form.elements.organization.value,
    hasChildren: form.elements.hasChildren.checked,
    hireDate: form.elements.hireDate.value,
    grade: form.elements.grade.value,
    specialty: form.elements.specialty.value,
    licenseCategory: form.elements.licenseCategory.value,
    experience: Number(form.elements.experience.value),
  };
}

classSelect.addEventListener("change", () => {
  updateExtrasVisibility();
  hideError();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const className = classSelect.value;
  if (!className) {
    showError("Выберите класс работника: Слесарь или Водитель.");
    return;
  }

  try {
    const data = collectFormData();
    const worker =
      className === "Locksmith" ? new Locksmith(data) : new Driver(data);
    workers.push(worker);
    persist();
    renderTable();
    hideError();
    showToast("Добавлен: " + worker.fullName + " (" + worker.className + ")");
    form.reset();
    updateExtrasVisibility();
  } catch (err) {
    showError(err.message);
  }
});

document
  .querySelector("#workersTable tbody")
  .addEventListener("click", (event) => {
    const btn = event.target.closest('button[data-action="remove"]');
    if (!btn) return;

    const worker = workers.find((w) => w.id === btn.dataset.id);
    if (worker && worker.remove()) {
      persist();
      renderTable();
      showToast("Удалён: " + worker.fullName);
    }
  });

restore();
updateExtrasVisibility();
renderTable();
