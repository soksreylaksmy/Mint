const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");
const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");

lengthSlider.oninput = () => {
    lengthValue.textContent = lengthSlider.value;
};

function generatePassword() { ///gen a pass based on user choices
    const length = parseInt(lengthSlider.value);
    const upper = document.getElementById("uppercase").checked;
    const numbers = document.getElementById("numbers").checked;
    const symbols = document.getElementById("symbols").checked;

    let chars = "abcdefghijklmnopqrstuvwxyz";
    if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (numbers) chars += "0123456789";
    if (symbols) chars += "!@#$%^&*()_+{}[]<>?";

    if (chars.length === 0) {
        alert("Select at least one character type.");
        return;
    }

    let password = "";
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
        password += chars[array[i] % chars.length];
    }

    document.getElementById("password").value = password;
    checkStrength(password);
}

function checkStrength(password) { //check the streght
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const percent = (score / 4) * 100;
    strengthFill.style.width = percent + "%";

    if (percent <= 25) {
        strengthFill.style.background = "red";
        strengthText.textContent = "Strength: Weak";
    } else if (percent <= 50) {
        strengthFill.style.background = "orange";
        strengthText.textContent = "Strength: Medium";
    } else if (percent <= 75) {
        strengthFill.style.background = "#facc15";
        strengthText.textContent = "Strength: Strong";
    } else {
        strengthFill.style.background = "#14b8a6";
        strengthText.textContent = "Strength: Very Strong";
    }
}

function copyPassword() { //copy the pass button
    const pass = document.getElementById("password");
    pass.select();
    document.execCommand("copy");
    alert("Password copied!");
}

function savePassword() { ///save em to vault with nickname
    const password = document.getElementById("password").value;
    const nickname = document.getElementById("nickname").value;

    if (!password || !nickname) {
        alert("Please enter nickname and generate password.");
        return;
    }

    let vault = JSON.parse(localStorage.getItem("cipherVault")) || [];
    vault.push({ nickname, password });
    localStorage.setItem("cipherVault", JSON.stringify(vault));

    document.getElementById("nickname").value = "";
    displayVault();
}

function displayVault() {
    let vault = JSON.parse(localStorage.getItem("cipherVault")) || [];
    const list = document.getElementById("vaultList");
    list.innerHTML = "";

    vault.forEach((item, index) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span><strong>${item.nickname}:</strong> ${item.password}</span>
            <button class="delete-btn" onclick="deletePassword(${index})">Delete</button>
        `;
        list.appendChild(li);
    });
}

function deletePassword(index) {
    let vault = JSON.parse(localStorage.getItem("cipherVault"));
    vault.splice(index, 1);
    localStorage.setItem("cipherVault", JSON.stringify(vault));
    displayVault();
}

function downloadVault() {
    let vault = JSON.parse(localStorage.getItem("cipherVault")) || [];

    if (vault.length === 0) {
        alert("Vault is empty.");
        return;
    }

    let content = "CipherMint Vault Export\n";
    content += "=========================\n\n";

    vault.forEach(item => {
        content += `Platform: ${item.nickname}\n`;
        content += `Password: ${item.password}\n`;
        content += "-------------------------\n";
    });

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "CipherMint_Vault.txt";
    link.click();
}

displayVault();