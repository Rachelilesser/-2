// --- נתונים התחלתיים (Seed Data) ---
const defaultUsers = [
    { username: 'admin', password: '1234', settings: { darkMode: false, delay: 2 } }
];

const defaultRecipes = [
    {
        id: 1,
        title: 'חביתה מקושקשת',
        image: 'https://images.pexels.com/photos/10305018/pexels-photo-10305018.jpeg?auto=compress&cs=tinysrgb&w=600',
        ingredients: '2 ביצים, קורט מלח, כף שמן',
        instructions: [
            'שבור את הביצים לקערה',
            'הוסף מלח וערבב היטב',
            'חמם שמן במחבת',
            'שפוך את הביצים וערבב עד שמוכן'
        ]
    }
];

// משתנים גלובליים
let currentUser = null;
let recipes = [];
let speechUtterance = null;
let isSpeaking = false;
let timeoutId = null;

// --- אתחול (Initialization) ---
window.onload = function() {
    initData();
};

function initData() {
    let users = JSON.parse(localStorage.getItem('users'));
    let storedRecipes = JSON.parse(localStorage.getItem('recipes'));

    // תיקון אוטומטי: אם אין משתמשים בכלל, ניצור את ברירת המחדל
    if (!users || users.length === 0) {
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }

    // תיקון אוטומטי: אם אין מתכונים, ניצור את ברירת המחדל
    if (!storedRecipes || storedRecipes.length === 0) {
        localStorage.setItem('recipes', JSON.stringify(defaultRecipes));
        recipes = defaultRecipes;
    } else {
        recipes = storedRecipes;
    }
}

// פונקציית עזר למקרה של תקלה (כפתור אפור במסך הכניסה)
function resetSystem() {
    if(confirm("האם לאפס את כל הנתונים? זה ימחוק את כל המתכונים שהוספת.")) {
        localStorage.clear();
        location.reload();
    }
}

// --- ניהול מסכים ---
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

// --- לוגיקת משתמשים (Login/Settings) ---
function login() {
    const userIn = document.getElementById('username').value.trim();
    const passIn = document.getElementById('password').value.trim();
    
    // טעינה מחדש מהזיכרון כדי לוודא שיש נתונים עדכניים
    const users = JSON.parse(localStorage.getItem('users'));

    const user = users.find(u => u.username === userIn && u.password === passIn);

    if (user) {
        currentUser = user;
        applySettings();
        document.getElementById('login-msg').innerText = '';
        renderRecipes();
        showScreen('list-screen');
    } else {
        document.getElementById('login-msg').innerText = 'שם משתמש או סיסמה שגויים';
    }
}

function logout() {
    currentUser = null;
    stopSpeaking();
    showScreen('login-screen');
}

function applySettings() {
    if (currentUser.settings.darkMode) {
        document.body.classList.add('dark-mode');
        document.getElementById('dark-mode-toggle').checked = true;
    } else {
        document.body.classList.remove('dark-mode');
        document.getElementById('dark-mode-toggle').checked = false;
    }
    document.getElementById('speech-delay').value = currentUser.settings.delay;
}

function saveSettings() {
    const darkMode = document.getElementById('dark-mode-toggle').checked;
    const delay = document.getElementById('speech-delay').value;

    currentUser.settings = { darkMode, delay: parseInt(delay) };

    // שמירת העדכונים ב-LocalStorage
    const users = JSON.parse(localStorage.getItem('users'));
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
    }

    applySettings();
    showScreen('list-screen');
}

// --- לוגיקת מתכונים ---
function renderRecipes(filterText = '') {
    const container = document.getElementById('recipes-container');
    container.innerHTML = '';

    const filtered = recipes.filter(r => r.title.includes(filterText));

    filtered.forEach(recipe => {
        const div = document.createElement('div');
        div.className = 'recipe-card';
        
        // בחירת תמונה: אם אין, שים אייקון ברירת מחדל
        const imgSrc = recipe.image ? recipe.image : 'https://cdn-icons-png.flaticon.com/512/3565/3565418.png';

        div.innerHTML = `
            <img src="${imgSrc}" alt="${recipe.title}">
            <span>${recipe.title}</span>
        `;
        
        div.onclick = () => openRecipe(recipe);
        container.appendChild(div);
    });
}

function filterRecipes() {
    const text = document.getElementById('search-box').value;
    renderRecipes(text);
}

function addRecipe() {
    const title = document.getElementById('new-title').value;
    const image = document.getElementById('new-image').value;
    const ing = document.getElementById('new-ingredients').value;
    const inst = document.getElementById('new-instructions').value;

    if (!title || !inst) {
        alert('חובה למלא שם והוראות');
        return;
    }

    const newRecipe = {
        id: Date.now(),
        title: title,
        image: image,
        ingredients: ing,
        instructions: inst.split('\n')
    };

    recipes.push(newRecipe);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    
    // ניקוי שדות
    document.getElementById('new-title').value = '';
    document.getElementById('new-image').value = '';
    document.getElementById('new-ingredients').value = '';
    document.getElementById('new-instructions').value = '';

    renderRecipes();
}

// --- תצוגת מתכון ומנגנון הקראה (TTS) ---
let currentInstructions = [];

function openRecipe(recipe) {
    document.getElementById('view-title').innerText = recipe.title;
    document.getElementById('view-ingredients').innerText = recipe.ingredients;
    
    // הצגת תמונה
    const imgElement = document.getElementById('view-image');
    if (recipe.image) {
        imgElement.src = recipe.image;
        imgElement.style.display = 'block';
    } else {
        imgElement.style.display = 'none';
    }

    // הצגת הוראות
    const ul = document.getElementById('view-instructions');
    ul.innerHTML = '';
    recipe.instructions.forEach((line, index) => {
        const li = document.createElement('li');
        li.innerText = line;
        li.id = `step-${index}`;
        ul.appendChild(li);
    });

    currentInstructions = recipe.instructions;
    showScreen('recipe-view-screen');
}

function speakStep(index) {
    if (!isSpeaking || index >= currentInstructions.length) {
        isSpeaking = false;
        document.getElementById('speaking-status').innerText = 'סיום';
        return;
    }

    document.querySelectorAll('li').forEach(li => li.classList.remove('highlight'));
    const currentLi = document.getElementById(`step-${index}`);
    if(currentLi) currentLi.classList.add('highlight');

    const msg = new SpeechSynthesisUtterance(currentInstructions[index]);
    msg.lang = 'he-IL';

    msg.onend = function() {
        const delayMs = (currentUser.settings.delay || 0) * 1000;
        document.getElementById('speaking-status').innerText = `ממתין ${currentUser.settings.delay} שניות...`;
        
        timeoutId = setTimeout(() => {
            document.getElementById('speaking-status').innerText = 'מקריא...';
            speakStep(index + 1);
        }, delayMs);
    };

    window.speechSynthesis.speak(msg);
}

function startSpeaking() {
    if (isSpeaking) return;
    isSpeaking = true;
    document.getElementById('speaking-status').innerText = 'מתחיל...';
    window.speechSynthesis.cancel();
    speakStep(0);
}

function stopSpeaking() {
    isSpeaking = false;
    clearTimeout(timeoutId);
    window.speechSynthesis.cancel();
    document.getElementById('speaking-status').innerText = 'נעצר.';
    document.querySelectorAll('li').forEach(li => li.classList.remove('highlight'));
}