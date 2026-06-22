
/**
 * CHRONOS - Logic Engine
 * High-precision timing using Delta calculation
 */

class Stopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isRunning = false;
        this.laps = [];

        // DOM Elements
        this.displayUnits = document.querySelectorAll('.unit');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.lapBtn = document.getElementById('lap-btn');
        this.lapsList = document.getElementById('laps-list');
        this.emptyState = document.getElementById('empty-state');
        this.statusTag = document.getElementById('status-tag');
        this.fastestStat = document.getElementById('fastest-stat');

        this.init();
    }

    init() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());

        // Accessibility: Keyboard support
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.isRunning ? this.pause() : this.start();
            }
            if (e.code === 'KeyL' && this.isRunning) this.recordLap();
            if (e.code === 'KeyR') this.reset();
        });
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.startTime = Date.now() - this.elapsedTime;
        
        this.timerInterval = setInterval(() => {
            this.elapsedTime = Date.now() - this.startTime;
            this.updateDisplay();
        }, 10); // Update every 10ms for smooth MS display

        this.updateUIStates();
    }

    pause() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        clearInterval(this.timerInterval);
        this.updateUIStates();
    }

    reset() {
        this.pause();
        this.elapsedTime = 0;
        this.laps = [];
        this.updateDisplay();
        this.renderLaps();
        this.updateUIStates();
        
        // Reset specific UI elements
        this.fastestStat.classList.add('hidden');
    }

    recordLap() {
        const lapTime = this.elapsedTime;
        const lapDuration = this.laps.length === 0 ? 
            lapTime : 
            lapTime - this.laps[0].totalTime;

        const lapEntry = {
            id: this.laps.length + 1,
            duration: lapDuration,
            totalTime: lapTime,
            formatted: this.formatTime(lapTime)
        };

        // Add to beginning of array
        this.laps.unshift(lapEntry);
        this.renderLaps();
    }

    formatTime(ms) {
        let hours = Math.floor(ms / 3600000);
        let minutes = Math.floor((ms % 3600000) / 60000);
        let seconds = Math.floor((ms % 60000) / 1000);
        let milliseconds = Math.floor((ms % 1000) / 10);

        return {
            h: hours.toString().padStart(2, '0'),
            m: minutes.toString().padStart(2, '0'),
            s: seconds.toString().padStart(2, '0'),
            ms: milliseconds.toString().padStart(2, '0')
        };
    }

    updateDisplay() {
        const time = this.formatTime(this.elapsedTime);
        this.displayUnits[0].textContent = time.h;
        this.displayUnits[1].textContent = time.m;
        this.displayUnits[2].textContent = time.s;
        this.displayUnits[3].textContent = time.ms;
    }

    updateUIStates() {
        if (this.isRunning) {
            this.startBtn.classList.add('hidden');
            this.pauseBtn.classList.remove('hidden');
            this.lapBtn.disabled = false;
            this.statusTag.textContent = 'Running';
            this.statusTag.style.color = 'var(--success)';
        } else {
            this.startBtn.classList.remove('hidden');
            this.pauseBtn.classList.add('hidden');
            this.lapBtn.disabled = true;
            this.statusTag.textContent = this.elapsedTime > 0 ? 'Paused' : 'Ready';
            this.statusTag.style.color = 'var(--text-muted)';
        }
    }

    renderLaps() {
        this.lapsList.innerHTML = '';
        
        if (this.laps.length === 0) {
            this.emptyState.classList.remove('hidden');
            return;
        }

        this.emptyState.classList.add('hidden');

        // Identify fastest and slowest laps (based on duration between laps)
        let fastestIdx = -1;
        let slowestIdx = -1;

        if (this.laps.length > 1) {
            const durations = this.laps.map(l => l.duration);
            const minDur = Math.min(...durations);
            const maxDur = Math.max(...durations);
            fastestIdx = this.laps.findIndex(l => l.duration === minDur);
            slowestIdx = this.laps.findIndex(l => l.duration === maxDur);
            
            // Update Stats Bar
            const fastest = this.formatTime(minDur);
            this.fastestStat.textContent = `Fastest: ${fastest.m}:${fastest.s}:${fastest.ms}`;
            this.fastestStat.classList.remove('hidden');
        }

        this.laps.forEach((lap, index) => {
            const li = document.createElement('li');
            li.className = 'lap-item';
            if (index === fastestIdx && this.laps.length > 1) li.classList.add('fastest');
            if (index === slowestIdx && this.laps.length > 1) li.classList.add('slowest');

            li.innerHTML = `
                <span class="lap-num">Lap ${lap.id}</span>
                <span class="lap-time">${lap.formatted.h}:${lap.formatted.m}:${lap.formatted.s}:${lap.formatted.ms}</span>
            `;
            this.lapsList.appendChild(li);
        });
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new Stopwatch();
});