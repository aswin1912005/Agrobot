let queryStack = [];
let stackIndex = -1;

async function sendMessage() {
  const input = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");
  const userText = input.value.trim();

  if (userText === "") return;

  queryStack.push(userText);
  stackIndex = queryStack.length;

  chatBox.innerHTML += `<div><strong>You:</strong> ${userText}</div>`;

  const typingDiv = document.createElement("div");
  typingDiv.id = "typing";
  typingDiv.innerHTML = `<em>AgroBot is typing...</em>`;
  chatBox.appendChild(typingDiv);

  chatBox.scrollTop = chatBox.scrollHeight;

  setTimeout(async () => {
    const response = await getBotResponse(userText);
    typingDiv.remove();
    typeResponse(response, chatBox);
  }, 800);

  input.value = "";
}

function typeResponse(text, chatBox) {
  const botDiv = document.createElement("div");
  botDiv.innerHTML = `<strong style="color:green;">AgroBot:</strong><br>`;
  chatBox.appendChild(botDiv);

  const lines = text.split(/(?<=\.)\s+/);
  let i = 0;

  function typeLine() {
    if (i < lines.length) {
      botDiv.innerHTML += lines[i] + "<br>";
      i++;
      chatBox.scrollTop = chatBox.scrollHeight;
      setTimeout(typeLine, 350);
    }
  }

  typeLine();
}

async function getBotResponse(input) {
  const lower = input.toLowerCase().trim();

  const greetings = {
    "hi": "Hello! 👋 How can I help you in farming today?",
    "hello": "Hello! 😊 Tell me any crop name or farming issue.",
    "hey": "Hey there! 🌾 How can I assist you?",
    "vanakkam": "வணக்கம்! எப்படி உதவலாம்?",
    "bye": "Goodbye! 👋 Take care and happy farming!",
    "goodbye": "Goodbye! 🌱 Visit again!",
    "thanks": "You're welcome! 😊",
    "thank you": "You're welcome! 🙏"
  };

  if (greetings[lower]) return greetings[lower];

  const cropMap = {
    "rice": "Rice", "paddy": "Rice", "wheat": "Wheat", "maize": "Maize",
    "corn": "Maize", "barley": "Barley", "oats": "Oat", "rye": "Rye",
    "millet": "Millet", "ragi": "Finger millet", "finger millet": "Finger millet",
    "foxtail millet": "Foxtail millet", "varagu": "Kodo millet",
    "kodo millet": "Kodo millet", "samai": "Little millet",
    "little millet": "Little millet", "pearl millet": "Pearl millet",
    "bajra": "Pearl millet", "jowar": "Sorghum", "cholam": "Sorghum",
    "sorghum": "Sorghum", "sugarcane": "Sugarcane", "groundnut": "Peanut",
    "peanut": "Peanut", "sesame": "Sesame", "gingelly": "Sesame",
    "sunflower": "Sunflower", "soybean": "Soybean", "mustard": "Mustard",
    "rapeseed": "Rapeseed", "cotton": "Cotton", "jute": "Jute",
    "banana": "Banana", "mango": "Mango", "apple": "Apple",
    "orange": "Orange", "grape": "Grape", "papaya": "Papaya",
    "pineapple": "Pineapple", "pomegranate": "Pomegranate",
    "guava": "Guava", "tomato": "Tomato", "onion": "Onion",
    "potato": "Potato", "carrot": "Carrot", "brinjal": "Eggplant",
    "eggplant": "Eggplant", "cabbage": "Cabbage", "cauliflower": "Cauliflower",
    "beans": "Green bean", "ladyfinger": "Okra", "okra": "Okra",
    "tea": "Tea", "coffee": "Coffee", "cocoa": "Cocoa",
    "chili": "Chili pepper", "chilli": "Chili pepper",
    "turmeric": "Turmeric", "ginger": "Ginger", "cardamom": "Cardamom",
    "coriander": "Coriander", "cumin": "Cumin", "pepper": "Black pepper",
    "gram": "Chickpea", "chickpea": "Chickpea", "black gram": "Black gram",
    "urd": "Black gram", "moong": "Mung bean", "mung bean": "Mung bean",
    "green gram": "Mung bean", "red gram": "Pigeon pea",
    "pigeon pea": "Pigeon pea", "tur": "Pigeon pea",
    "masoor": "Lentil", "lentil": "Lentil", "alfalfa": "Alfalfa",
    "clover": "Clover", "beetroot": "Beetroot", "spinach": "Spinach",
    "cucumber": "Cucumber", "pumpkin": "Pumpkin",
    "watermelon": "Watermelon", "muskmelon": "Muskmelon"
  };

  let foundCrop = null;
  for (const key in cropMap) {
    if (lower.includes(key)) {
      foundCrop = cropMap[key];
      break;
    }
  }

  let query = foundCrop ? foundCrop : input.trim();

  const searchUrl =
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;

  try {
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();

    if (!searchData.query.search.length) return "❌ No relevant Wikipedia result found.";

    const bestTitle = searchData.query.search[0].title;

    const summaryUrl =
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle)}`;

    const summaryRes = await fetch(summaryUrl);
    const data = await summaryRes.json();

    return data.extract || "ℹ️ No detailed summary found.";

  } catch (error) {
    return "❌ Error fetching data from Wikipedia.";
  }
}

window.onload = function () {
  const chatBox = document.getElementById("chat-box");
  chatBox.innerHTML += `
    <div>
      <strong style="color:green;">AgriBot:</strong> Hi!
</div>
  `;
};

document.getElementById("user-input").addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});

document.addEventListener("keydown", function (e) {
  const input = document.getElementById("user-input");

  if (e.key === "ArrowUp") {
    if (stackIndex > 0) {
      stackIndex--;
      input.value = queryStack[stackIndex];
    }
  }

  if (e.key === "ArrowDown") {
    if (stackIndex < queryStack.length - 1) {
      stackIndex++;
      input.value = queryStack[stackIndex];
    } else {
      stackIndex = queryStack.length;
      input.value = "";
    }
  }
});
