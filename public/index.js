document.addEventListener('DOMContentLoaded', () => {
    const exprDisplay = document.getElementById('expr-display');
    const currentDisplay = document.getElementById('current-display');
    const themeToggle = document.getElementById('theme-toggle');
    const historyToggle = document.getElementById('history-toggle');
    const historyDrawer = document.getElementById('history-drawer');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    let currentInput = '0';
    let expression = '';
    let isEvaluated = false;

    // Load theme preference
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-theme');
        toggleThemeIcons(true);
    }

    // Load History initially
    fetchHistory();

    // Theme Toggle click handler
    themeToggle.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        toggleThemeIcons(isLight);
    });

    function toggleThemeIcons(isLight) {
        const sun = themeToggle.querySelector('.sun-icon');
        const moon = themeToggle.querySelector('.moon-icon');
        if (isLight) {
            sun.classList.add('hidden');
            moon.classList.remove('hidden');
        } else {
            sun.classList.remove('hidden');
            moon.classList.add('hidden');
        }
    }

    // History Toggle click handler
    historyToggle.addEventListener('click', () => {
        historyDrawer.classList.toggle('closed');
    });

    // Keyboard support mapping
    window.addEventListener('keydown', (e) => {
        const key = e.key;
        if (key >= '0' && key <= '9') {
            handleNumber(key);
        } else if (key === '.') {
            handleDecimal();
        } else if (key === '+' || key === '-' || key === '*' || key === '/') {
            handleOperator(key);
        } else if (key === '^') {
            handleOperator('^');
        } else if (key === 'Enter' || key === '=') {
            handleEvaluate();
        } else if (key === 'Backspace') {
            handleBackspace();
        } else if (key === 'Escape') {
            handleClear();
        }
    });

    // Event Delegation for keypad
    document.querySelector('.calc-keypad').addEventListener('click', (e) => {
        const target = e.target.closest('.key');
        if (!target) return;

        const val = target.dataset.val;
        const action = target.dataset.action;

        if (val) {
            if (target.classList.contains('num-key')) {
                if (val === '.') handleDecimal();
                else handleNumber(val);
            } else if (target.classList.contains('operator-key')) {
                handleOperator(val);
            } else if (target.classList.contains('func-key')) {
                handleFunction(val);
            }
        } else if (action) {
            if (action === 'clear') handleClear();
            else if (action === 'backspace') handleBackspace();
            else if (action === 'negate') handleNegate();
            else if (action === 'sqrt') handleSqrt();
            else if (action === 'equals') handleEvaluate();
        }
    });

    function handleNumber(num) {
        if (isEvaluated) {
            currentInput = num;
            isEvaluated = false;
        } else {
            if (currentInput === '0') {
                currentInput = num;
            } else {
                currentInput += num;
            }
        }
        updateDisplay();
    }

    function handleDecimal() {
        if (isEvaluated) {
            currentInput = '0.';
            isEvaluated = false;
            updateDisplay();
            return;
        }
        
        // Check if current input segment already contains a decimal
        if (!currentInput.includes('.')) {
            currentInput += '.';
        }
        updateDisplay();
    }

    function handleOperator(op) {
        let opSymbol = op;
        if (op === '*') opSymbol = '×';
        if (op === '/') opSymbol = '÷';

        if (isEvaluated) {
            expression = currentInput + ' ' + opSymbol + ' ';
            currentInput = '0';
            isEvaluated = false;
        } else {
            if (currentInput === '0' && expression !== '') {
                // If expression ends with an operator, replace it
                const trimmed = expression.trim();
                if (trimmed.match(/[+\-×÷^]$/)) {
                    expression = trimmed.slice(0, -1) + opSymbol + ' ';
                } else {
                    expression += ' ' + opSymbol + ' ';
                }
            } else {
                expression += currentInput + ' ' + opSymbol + ' ';
                currentInput = '0';
            }
        }
        updateDisplay();
    }

    function handleFunction(func) {
        if (func === 'pi') {
            currentInput = Math.PI.toString();
        } else {
            // functions: sin(, cos(
            if (isEvaluated) {
                expression = func;
                currentInput = '0';
                isEvaluated = false;
            } else {
                if (currentInput === '0') {
                    expression += func;
                } else {
                    expression += currentInput + ' × ' + func;
                    currentInput = '0';
                }
            }
        }
        updateDisplay();
    }

    function handleClear() {
        currentInput = '0';
        expression = '';
        isEvaluated = false;
        updateDisplay();
    }

    function handleBackspace() {
        if (isEvaluated) {
            expression = '';
            isEvaluated = false;
            return;
        }
        if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
        updateDisplay();
    }

    function handleNegate() {
        if (currentInput !== '0') {
            if (currentInput.startsWith('-')) {
                currentInput = currentInput.slice(1);
            } else {
                currentInput = '-' + currentInput;
            }
            updateDisplay();
        }
    }

    function handleSqrt() {
        if (isEvaluated) {
            expression = 'sqrt(' + currentInput + ')';
            currentInput = '0';
            isEvaluated = false;
        } else {
            if (currentInput !== '0') {
                expression += 'sqrt(' + currentInput + ')';
                currentInput = '0';
            } else {
                expression += 'sqrt(';
            }
        }
        updateDisplay();
    }

    function handleEvaluate() {
        let fullExpression = expression + (currentInput !== '0' ? currentInput : '');
        if (!fullExpression.trim()) return;

        // If expression ends with an operator and currentInput is 0, trim it
        if (currentInput === '0' && expression.trim().match(/[+\-×÷^]$/)) {
            fullExpression = expression.trim().slice(0, -1);
        }

        try {
            const result = safeEval(fullExpression);
            
            // Format result to avoid floating point precision errors
            let formattedResult = Number(result.toFixed(10)).toString();
            
            saveHistoryEntry(fullExpression, formattedResult);

            exprDisplay.textContent = fullExpression + ' =';
            currentInput = formattedResult;
            expression = '';
            isEvaluated = true;
            updateDisplay();
        } catch (error) {
            console.error(error);
            currentDisplay.textContent = 'Error';
            setTimeout(() => {
                updateDisplay();
            }, 1200);
        }
    }

    function updateDisplay() {
        exprDisplay.textContent = expression;
        currentDisplay.textContent = currentInput;
    }

    // Safe mathematical evaluator
    function safeEval(expr) {
        let sanitized = expr
            .replace(/÷/g, '/')
            .replace(/×/g, '*')
            .replace(/π/g, 'Math.PI')
            .replace(/pi/g, 'Math.PI')
            .replace(/\^/g, '**')
            .replace(/sin\(/g, 'Math.sin(')
            .replace(/cos\(/g, 'Math.cos(')
            .replace(/sqrt\(/g, 'Math.sqrt(');

        // Balance brackets automatically
        let openBrackets = (sanitized.match(/\(/g) || []).length;
        let closeBrackets = (sanitized.match(/\)/g) || []).length;
        while (openBrackets > closeBrackets) {
            sanitized += ')';
            closeBrackets++;
        }

        // Validate allowed characters: digits, standard operators, parentheses, decimal, and safe functions
        const checkStr = sanitized
            .replace(/Math\.(sin|cos|sqrt|PI)/g, '')
            .replace(/\*\*/g, '*');

        if (/[^0-9+\-*/().%\s]/.test(checkStr)) {
            throw new Error("Invalid characters");
        }

        const result = new Function(`return (${sanitized});`)();
        if (result === undefined || isNaN(result) || !isFinite(result)) {
            throw new Error("Invalid result");
        }
        return result;
    }

    // API & History Methods
    function fetchHistory() {
        fetch('/api/history')
            .then(res => {
                if (!res.ok) throw new Error();
                return res.json();
            })
            .then(data => {
                renderHistory(data);
            })
            .catch(() => {
                // Fallback to localStorage if server is not running
                const localHistory = JSON.parse(localStorage.getItem('calc_history') || '[]');
                renderHistory(localHistory);
            });
    }

    function saveHistoryEntry(expr, result) {
        const entry = { expression: expr, result: result, timestamp: Date.now() };

        fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        })
        .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            renderHistory(data.history);
        })
        .catch(() => {
            // LocalStorage fallback
            let localHistory = JSON.parse(localStorage.getItem('calc_history') || '[]');
            localHistory.unshift(entry);
            if (localHistory.length > 50) localHistory = localHistory.slice(0, 50);
            localStorage.setItem('calc_history', JSON.stringify(localHistory));
            renderHistory(localHistory);
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        fetch('/api/history', { method: 'DELETE' })
            .then(res => {
                if (!res.ok) throw new Error();
                return res.json();
            })
            .then(data => {
                renderHistory(data.history);
            })
            .catch(() => {
                // LocalStorage fallback
                localStorage.setItem('calc_history', JSON.stringify([]));
                renderHistory([]);
            });
    });

    function renderHistory(history) {
        historyList.innerHTML = '';
        if (history.length === 0) {
            historyList.innerHTML = '<div class="no-history">No history yet</div>';
            return;
        }

        history.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="hist-expr">${escapeHtml(item.expression)} =</div>
                <div class="hist-result">${escapeHtml(item.result)}</div>
            `;
            // Click history item to populate display
            div.addEventListener('click', () => {
                currentInput = item.result;
                expression = '';
                isEvaluated = true;
                updateDisplay();
            });
            historyList.appendChild(div);
        });
    }

    function escapeHtml(str) {
        return str.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});
