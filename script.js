let currentMeal = null;
let meals = { "조식": 0, "중식": 0, "석식": 0 };

function calculateRecommended() {
  const age = parseFloat(document.getElementById("age").value);
  const gender = document.getElementById("gender").value;
  const height = parseFloat(document.getElementById("height").value);
  const weight = parseFloat(document.getElementById("weight").value);
  const targetWeight = parseFloat(document.getElementById("targetWeight").value);
  const period = parseFloat(document.getElementById("period").value);

  if (!age || !height || !weight || !targetWeight || !period) {
    alert("모든 값을 입력해주세요!");
    return;
  }

  // BMR 계산 (Mifflin-St Jeor 공식)
  let BMR;
  if (gender === "male") {
    BMR = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    BMR = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const TDEE = BMR * 1.55; // 중간 활동량 기준

  // 감량 목표
  const totalDeficit = (weight - targetWeight) * 7700;
  const dailyDeficit = totalDeficit / (period * 7);

  let reduceDaily = Math.round(TDEE - dailyDeficit);
  if (reduceDaily < 1800) reduceDaily = 1800;

  const meal = Math.round(reduceDaily / 3);

  document.getElementById("dailyCal").innerText = `감량 섭취량(하루): ${reduceDaily.toLocaleString()} kal`;
  document.getElementById("mealCal").innerText = `감량 섭취량(1식): ${meal.toLocaleString()} kal`;

  localStorage.setItem("recommended", JSON.stringify({ daily: reduceDaily, meal }));
}

function selectMeal(meal) {
  currentMeal = meal;
  const area = document.getElementById("mealArea");
  area.innerHTML = `<h3>${meal} 식단 등록</h3>`;

  const inputContainer = document.createElement("div");
  inputContainer.id = "inputContainer";
  area.appendChild(inputContainer);

  addInput(inputContainer);

  const button = document.createElement("button");
  button.innerText = "총합 계산";
  button.onclick = () => calculateMeal(inputContainer);
  area.appendChild(button);
}

function addInput(container) {
  const input = document.createElement("input");
  input.type = "number";
  input.placeholder = "칼로리 입력";
  input.oninput = () => {
    if (container.lastChild === input && input.value !== "") {
      addInput(container);
    }
  };
  container.appendChild(input);
}

function calculateMeal(container) {
  const inputs = container.querySelectorAll("input");
  let sum = 0;
  inputs.forEach(i => {
    if (i.value) sum += parseInt(i.value);
  });

  if (sum === 0) {
    const msg = document.createElement("p");
    msg.style.color = "red";
    msg.innerText = "칼로리를 입력하지 않았습니다";
    container.appendChild(msg);
    setTimeout(() => msg.remove(), 1000);
    return;
  }

  meals[currentMeal] = sum;
  localStorage.setItem("meals", JSON.stringify(meals));
  updateSummary();
}

function updateSummary() {
  const summary = document.getElementById("summary");
  summary.innerHTML = "";
  let total = 0;
  for (let meal in meals) {
    if (meals[meal] > 0) {
      summary.innerHTML += `${meal}: ${meals[meal].toLocaleString()} kal<br>`;
      total += meals[meal];
    }
  }

  let line = `<strong>총합: ${total.toLocaleString()} kal</strong>`;

  const rec = JSON.parse(localStorage.getItem("recommended"));
  if (rec) {
    const daily = rec.daily;
    const diff = total - daily;
    const threshold = daily * 0.1;

    if (Math.abs(diff) <= threshold) {
      line += ` &nbsp;&nbsp; 👍 좋습니다 이렇게만 하세요`;
    } else if (diff > threshold) {
      line += ` &nbsp;&nbsp; ⚠️ 칼로리를 줄여야 합니다`;
    } else {
      line += ` &nbsp;&nbsp; 🍴 칼로리를 더 섭취하세요`;
    }
  }

  summary.innerHTML += line;
}

window.onload = () => {
  const rec = JSON.parse(localStorage.getItem("recommended"));
  if (rec) {
    document.getElementById("dailyCal").innerText = `감량 섭취량(하루): ${rec.daily.toLocaleString()} kal`;
    document.getElementById("mealCal").innerText = `감량 섭취량(1식): ${rec.meal.toLocaleString()} kal`;
  }
  const savedMeals = JSON.parse(localStorage.getItem("meals"));
  if (savedMeals) {
    meals = savedMeals;
    updateSummary();
  }
};
