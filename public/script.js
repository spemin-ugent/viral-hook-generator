const form = document.getElementById("hook-form");
const generateBtn = document.getElementById("generate-btn");
const regenerateBtn = document.getElementById("regenerate-btn");
const result = document.getElementById("result");
const status = document.getElementById("status");
const hookCountDisplay = document.getElementById("hook-count");

let lastPayload = null;

const setLoading = (isLoading) => {
    generateBtn.disabled = isLoading;
    regenerateBtn.disabled = isLoading || !lastPayload;
    status.textContent = isLoading ? "Generating viral hooks..." : "";
    if (isLoading) {
        result.style.opacity = "0.5";
    } else {
        result.style.opacity = "1";
    }
};

const getPayload = () => {
    const topic = document.getElementById("topic").value.trim();
    const platform = document.getElementById("platform").value;
    const audience = document.getElementById("audience").value.trim();
    const language = document.getElementById("language").value.trim();

    return {
        topic,
        platform,
        audience,
        language: language || "English"
    };
};

const validatePayload = (payload) => {
    if (!payload.topic || !payload.platform) {
        status.textContent = "Topic and Platform are required.";
        status.style.color = "red";
        return false;
    }
    status.style.color = "inherit";
    return true;
};

const copyToClipboard = async (text, element) => {
    try {
        await navigator.clipboard.writeText(text);
        const originalText = element.textContent;
        element.style.borderColor = "#28a745";
        element.style.background = "#d4edda";

        setTimeout(() => {
            element.style.borderColor = "";
            element.style.background = "";
        }, 1000);
    } catch (err) {
        console.error('Failed to copy: ', err);
    }
};

const displayHooks = (hooks) => {
    if (!hooks || hooks.length === 0) {
        result.innerHTML = '<div class="result">No hooks generated. Try again.</div>';
        hookCountDisplay.textContent = "0 hooks";
        return;
    }

    hookCountDisplay.textContent = `${hooks.length} hooks`;

    const ul = document.createElement('ul');
    ul.className = 'hook-list';

    hooks.forEach(hook => {
        const li = document.createElement('li');
        li.className = 'hook-item';
        li.textContent = hook;
        li.onclick = () => copyToClipboard(hook, li);
        ul.appendChild(li);
    });

    result.innerHTML = '';
    result.appendChild(ul);
};

const generateHooks = async (payload) => {
    setLoading(true);
    try {
        const response = await fetch("/viral-hook-generator/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        displayHooks(data.hooks);
        regenerateBtn.disabled = false;
        status.textContent = "Success! Click a hook to copy it.";
    } catch (error) {
        status.textContent = error.message;
        status.style.color = "red";
    } finally {
        setLoading(false);
    }
};

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = getPayload();
    if (!validatePayload(payload)) return;
    lastPayload = payload;
    generateHooks(payload);
});

regenerateBtn.addEventListener("click", () => {
    if (!lastPayload) return;
    generateHooks(lastPayload);
});
