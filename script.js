
document.addEventListener('DOMContentLoaded', () => {

    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    const emptyImage = document.querySelector('.empty-image');
    const todosContainer = document.querySelector('.todos-container');
    const progressBar = document.getElementById('progress');
    const progressNumbers = document.getElementById('numbers');
    const warningMsg = document.getElementById('warning-msg');

    const streakCount = document.getElementById('streak-count');
    const streakPill = document.getElementById('streak-pill');
    const summaryBtn = document.getElementById('summary-btn');
    const summaryPanel = document.getElementById('summary-panel');
    const reminderBtn = document.getElementById('reminder-btn');
    const reminderPanel = document.getElementById('reminder-panel');
    const setReminderBtn = document.getElementById('set-reminder-btn');
    const reminderStatus = document.getElementById('reminder-status');
    const aiInsightBtn = document.getElementById('ai-insight-btn');
    const aiInsightBox = document.getElementById('ai-insight-box');
    const aiTypingText = document.getElementById('ai-typing-text');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const filterBar = document.getElementById('filter-bar');
    const focusBtn = document.getElementById('focus-btn');
    const appFooter = document.getElementById('app-footer');
    const footerDate = document.getElementById('footer-date');
    const progressMood = document.getElementById('progress-mood');

    const today = new Date().toDateString();
    const todayFmt = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'short' });
    if (footerDate) footerDate.textContent = todayFmt;


    const initStreak = () => {
        let streak = parseInt(localStorage.getItem('nova_streak') || '0');
        const lastDate = localStorage.getItem('nova_lastActive');
        const yesterday = new Date(Date.now() - 86400000).toDateString();

        if (lastDate === today) {
            // already counted today
        } else if (lastDate === yesterday) {
            streak++;
            localStorage.setItem('nova_streak', streak);
            localStorage.setItem('nova_lastActive', today);
            streakPill.classList.add('pulse');
            setTimeout(() => streakPill.classList.remove('pulse'), 500);
        } else {
            streak = 1;
            localStorage.setItem('nova_streak', streak);
            localStorage.setItem('nova_lastActive', today);
        }

        streakCount.textContent = streak;
        document.getElementById('s-streak').textContent = streak + '🔥';
    };

    initStreak();


    const toggleEmptyState = () => {
        const hasTasks = taskList.children.length > 0;
        emptyImage.style.display = hasTasks ? 'none'  : 'block';
        todosContainer.style.width = hasTasks ? '100%'  : '50%';
        filterBar.style.display = hasTasks ? 'flex'  : 'none';
        appFooter.style.display = hasTasks ? 'flex'  : 'none';
    };

    const updateProgress = (checkCompletion = true) => {
        const total = taskList.children.length;
        const completed = taskList.querySelectorAll('.checkbox:checked').length;
        const pct = total ? Math.round((completed / total) * 100) : 0;

        progressBar.style.width = `${pct}%`;
        progressNumbers.textContent = `${completed} / ${total}`;

        if (progressMood) {
            if (total === 0)       progressMood.textContent = 'Add your first task!';
            else if (pct === 0)    progressMood.textContent = "Let's get started!";
            else if (pct < 40)     progressMood.textContent = 'Good start! 💪';
            else if (pct < 70)     progressMood.textContent = 'Keep it Up!';
            else if (pct < 100)    progressMood.textContent = "Almost there! 🔥";
            else                   progressMood.textContent = 'All done! 🎉';
        }

        updateSummaryStats(completed, total - completed, pct);
        if (checkCompletion && total > 0 && completed === total) triggerConfetti();
    };

    const updateSummaryStats = (done, pending, rate) => {
        document.getElementById('s-done').textContent    = done;
        document.getElementById('s-pending').textContent = pending;
        document.getElementById('s-rate').textContent    = rate + '%';
    };

    const saveTaskToLocalStorage = () => {
        const tasks = Array.from(taskList.querySelectorAll('li')).map(li => ({
            text:      li.querySelector('span').textContent,
            completed: li.querySelector('.checkbox').checked,
            addedAt:   li.dataset.addedAt || today
        }));
        localStorage.setItem('nova_tasks', JSON.stringify(tasks));

        const history = JSON.parse(localStorage.getItem('nova_history') || '{}');
        const done = tasks.filter(t => t.completed).length;
        history[today] = { total: tasks.length, done };
        localStorage.setItem('nova_history', JSON.stringify(history));
    };

    const loadTasksFromLocalStorage = () => {
        const saved = JSON.parse(localStorage.getItem('nova_tasks') || '[]');
        const oldSaved = JSON.parse(localStorage.getItem('tasks') || '[]');
        const source = saved.length ? saved : oldSaved;
        source.forEach(({ text, completed, addedAt }) => addTask(text, completed, addedAt));
        toggleEmptyState();
        updateProgress(false);
    };

    let warningTimer = null;

    const showWarning = () => {
        if (warningTimer) clearTimeout(warningTimer);
        warningMsg.style.display = 'block';
        taskInput.classList.remove('shake');
        void taskInput.offsetWidth;
        taskInput.classList.add('shake');
        taskInput.placeholder = 'Please enter a task first!';
        warningTimer = setTimeout(() => {
            warningMsg.style.display = 'none';
            taskInput.classList.remove('shake');
            taskInput.style.outline  = 'none';
            taskInput.placeholder    = 'Add a new task...';
            warningTimer = null;
        }, 2500);
    };

    const getTaskAge = (addedAt) => {
        if (!addedAt || addedAt === today) return '';
        const diff = Math.floor((new Date() - new Date(addedAt)) / 86400000);
        if (diff < 1) return '';
        const cls = diff >= 3 ? 'old' : '';
        const txt = diff === 1 ? '1d ago' : `${diff}d ago`;
        return `<span class="task-age ${cls}">${txt}</span>`;
    };


    let currentFilter = 'all';

    const applyFilter = (filter) => {
        currentFilter = filter;
        taskList.querySelectorAll('li').forEach(li => {
            const isDone = li.querySelector('.checkbox').checked;
            if (filter === 'all')    li.style.display = '';
            if (filter === 'active') li.style.display = isDone ? 'none' : '';
            if (filter === 'done')   li.style.display = isDone ? '' : 'none';
        });
        filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    };

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });


    const addTask = (text, completed = false, addedAt = today) => {
        const taskText = text || taskInput.value.trim();
        if (!taskText) { showWarning(); return; }

        const ageLabel = getTaskAge(addedAt);

        const li = document.createElement('li');
        li.dataset.addedAt = addedAt;
        li.innerHTML = `
            <input type="checkbox" class="checkbox" ${completed ? 'checked' : ''} />
            <span>${taskText}</span>
            ${ageLabel}
            <div class="task-buttons">
                <button class="edit-btn" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="delete-btn" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;

        const checkbox = li.querySelector('.checkbox');
        const editBtn  = li.querySelector('.edit-btn');

        if (completed) {
            li.classList.add('completed');
            editBtn.disabled            = true;
            editBtn.style.opacity       = '0.4';
            editBtn.style.pointerEvents = 'none';
        }

        checkbox.addEventListener('change', () => {
            const isChecked = checkbox.checked;
            li.classList.toggle('completed', isChecked);
            editBtn.disabled            = isChecked;
            editBtn.style.opacity       = isChecked ? '0.4' : '1';
            editBtn.style.pointerEvents = isChecked ? 'none' : 'auto';
            updateProgress();
            saveTaskToLocalStorage();
            applyFilter(currentFilter);
        });

        editBtn.addEventListener('click', () => {
            if (!checkbox.checked) {
                taskInput.value = li.querySelector('span').textContent;
                li.remove();
                toggleEmptyState();
                updateProgress(false);
                saveTaskToLocalStorage();
                taskInput.focus();
            }
        });

        li.querySelector('.delete-btn').addEventListener('click', () => {
            li.style.transform  = 'translateX(30px)';
            li.style.opacity = '0';
            li.style.transition = 'all 0.25s ease';
            setTimeout(() => {
                li.remove();
                toggleEmptyState();
                updateProgress();
                saveTaskToLocalStorage();
                applyFilter(currentFilter);
            }, 220);
        });

        taskList.appendChild(li);
        if (!text) taskInput.value = '';
        toggleEmptyState();
        updateProgress(false);
        saveTaskToLocalStorage();
        applyFilter(currentFilter);
    };

    if (taskForm) {
        taskForm.addEventListener('submit', (e) => { e.preventDefault(); addTask(); });
    }
    addTaskBtn.addEventListener('click', (e) => { e.preventDefault(); addTask(); });
    taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); addTask(); } });

    loadTasksFromLocalStorage();


    let focusOn = false;
    focusBtn.addEventListener('click', () => {
        focusOn = !focusOn;
        taskList.classList.toggle('focus-mode', focusOn);
        focusBtn.classList.toggle('on', focusOn);
        focusBtn.innerHTML = focusOn
            ? '<i class="fa-solid fa-eye"></i> Exit Focus'
            : '<i class="fa-solid fa-eye-slash"></i> Focus Mode';
    });


    
    summaryBtn.addEventListener('click', () => {
        const visible = summaryPanel.style.display !== 'none';
        summaryPanel.style.display  = visible ? 'none' : 'flex';
        summaryPanel.style.flexDirection  = 'column';
        summaryBtn.classList.toggle('active', !visible);
        if (!visible) {
            reminderPanel.style.display = 'none';
            reminderBtn.classList.remove('active');
        }
        const total = taskList.children.length;
        const completed = taskList.querySelectorAll('.checkbox:checked').length;
        const pct  = total ? Math.round((completed / total) * 100) : 0;
        updateSummaryStats(completed, total - completed, pct);
    });


    reminderBtn.addEventListener('click', () => {
        const visible = reminderPanel.style.display !== 'none';
        reminderPanel.style.display  = visible ? 'none' : 'flex';
        reminderPanel.style.flexDirection = 'column';
        reminderBtn.classList.toggle('active', !visible);
        if (!visible) {
            summaryPanel.style.display = 'none';
            summaryBtn.classList.remove('active');
        }
        const saved = localStorage.getItem('nova_reminderTime');
        if (saved) {
            document.getElementById('reminder-time').value = saved;
            reminderStatus.textContent = `⏰ Reminder set for ${saved}`;
        }
    });

    setReminderBtn.addEventListener('click', () => {
        const time = document.getElementById('reminder-time').value;
        if (!time) return;

        localStorage.setItem('nova_reminderTime', time);
        reminderStatus.textContent = `✅ Reminder set for ${time} daily!`;

        if ('Notification' in window) {
            Notification.requestPermission().then(perm => {
                if (perm === 'granted') {
                    scheduleReminder(time);
                    reminderStatus.textContent = `✅ Reminder set for ${time} — notifications on!`;
                } else {
                    reminderStatus.textContent = `⚠️ Saved at ${time} (allow notifications for alerts)`;
                }
            });
        }
    });

    const scheduleReminder = (timeStr) => {
        const [h, m] = timeStr.split(':').map(Number);
        const now = new Date();
        const target = new Date();
        target.setHours(h, m, 0, 0);
        if (target <= now) target.setDate(target.getDate() + 1);
        const ms = target - now;

        clearTimeout(window._reminderTimeout);
        window._reminderTimeout = setTimeout(() => {
            const pending = taskList.querySelectorAll('li:not(.completed)').length;
            new Notification('TaskNova ✨', {
                body: pending > 0
                    ? `You have ${pending} task${pending > 1 ? 's' : ''} pending. Let's get them done!`
                    : 'No pending tasks! Great job today 🎉',
                icon: './images/bg2.jpg'
            });
        }, ms);
    };

    const savedTime = localStorage.getItem('nova_reminderTime');
    if (savedTime && 'Notification' in window && Notification.permission === 'granted') {
        scheduleReminder(savedTime);
    }


    const GEMINI_API_KEY = CONFIG.GEMINI_API_KEY;

    aiInsightBtn.addEventListener('click', async () => {
        const total = taskList.children.length;
        const done = taskList.querySelectorAll('.checkbox:checked').length;
        const pending = total - done;
        const streak  = parseInt(localStorage.getItem('nova_streak') || '0');
        const pct  = total ? Math.round((done / total) * 100) : 0;

        const taskNames = Array.from(taskList.querySelectorAll('li')).map(li => ({
            text: li.querySelector('span').textContent,
            done: li.querySelector('.checkbox').checked
        }));

        const prompt = `You are a friendly productivity coach. A user is using their to-do list app.

Current stats:
- Tasks completed today: ${done} / ${total} (${pct}%)
- Pending tasks: ${pending}
- Current streak: ${streak} day${streak !== 1 ? 's' : ''}
- Task list: ${JSON.stringify(taskNames)}

Give a SHORT, warm, personalized productivity insight in 2-3 sentences max.
Include: one specific observation about their tasks, one actionable tip, one encouraging line.
Be conversational, not robotic. No bullet points. No emojis overload — max 1-2.`;

        aiInsightBtn.disabled  = true;
        aiInsightBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Thinking...';
        aiInsightBox.style.display = 'block';
        aiTypingText.textContent   = '';

        try {
            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: { maxOutputTokens: 200, temperature: 0.8 }
                    })
                }
            );

            const data = await res.json();

            if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
                typeText(data.candidates[0].content.parts[0].text.trim());
            } else if (data.error) {
                typeText(`❌ ${data.error.message}`);
            } else {
                typeText('Could not get insight. Check your API key.');
            }

        } catch (err) {
            typeText('⚠️ Network error. Check your internet connection and try again.');
            console.error(err);
        } finally {
            aiInsightBtn.disabled  = false;
            aiInsightBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Get AI Productivity Insight';
        }
    });

    const typeText = (text) => {
        aiTypingText.textContent = '';
        let i = 0;
        const type = setInterval(() => {
            if (i < text.length) {
                aiTypingText.textContent += text[i++];
            } else {
                clearInterval(type);
            }
        }, 14);
    };

});


const triggerConfetti = () => {
    const count    = 200;
    const defaults = { origin: { y: 0.7 } };

    function fire(particleRatio, opts) {
        confetti(Object.assign({}, defaults, opts, {
            particleCount: Math.floor(count * particleRatio),
        }));
    }

    fire(0.25, { spread: 26,  startVelocity: 55 });
    fire(0.2,  { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1,  { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1,  { spread: 120, startVelocity: 45 });
};



