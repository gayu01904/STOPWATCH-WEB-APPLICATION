class Stopwatch {
    constructor() {
        this.isRunning = false;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.intervalId = null;
        this.lapTimes = [];
        this.lastLapTime = 0;
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }

    initializeElements() {
        this.hoursElement = document.getElementById('hours');
        this.minutesElement = document.getElementById('minutes');
        this.secondsElement = document.getElementById('seconds');
        this.millisecondsElement = document.getElementById('milliseconds');
        
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        
        this.lapList = document.getElementById('lapList');
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        
        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.isRunning) {
                    this.pause();
                } else {
                    this.start();
                }
            } else if (e.code === 'KeyL') {
                if (this.isRunning) {
                    this.recordLap();
                }
            } else if (e.code === 'KeyR') {
                this.reset();
            }
        });
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startTime = Date.now() - this.elapsedTime;
            this.intervalId = setInterval(() => this.updateDisplay(), 10);
            
            this.updateButtonStates();
            this.addButtonAnimation(this.startBtn);
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.elapsedTime = Date.now() - this.startTime;
            clearInterval(this.intervalId);
            
            this.updateButtonStates();
            this.addButtonAnimation(this.pauseBtn);
        }
    }

    reset() {
        this.isRunning = false;
        this.elapsedTime = 0;
        this.lapTimes = [];
        this.lastLapTime = 0;
        clearInterval(this.intervalId);
        
        this.updateDisplay();
        this.updateButtonStates();
        this.updateLapList();
        this.addButtonAnimation(this.resetBtn);
    }

    recordLap() {
        if (this.isRunning) {
            const currentTime = this.getCurrentTime();
            const lapTime = currentTime - this.lastLapTime;
            this.lastLapTime = currentTime;
            
            this.lapTimes.push({
                lapNumber: this.lapTimes.length + 1,
                totalTime: currentTime,
                lapTime: lapTime
            });
            
            this.updateLapList();
            this.addButtonAnimation(this.lapBtn);
        }
    }

    getCurrentTime() {
        if (this.isRunning) {
            return Date.now() - this.startTime;
        }
        return this.elapsedTime;
    }

    updateDisplay() {
        const time = this.getCurrentTime();
        const hours = Math.floor(time / 3600000);
        const minutes = Math.floor((time % 3600000) / 60000);
        const seconds = Math.floor((time % 60000) / 1000);
        const milliseconds = Math.floor((time % 1000) / 10);

        this.hoursElement.textContent = hours.toString().padStart(2, '0');
        this.minutesElement.textContent = minutes.toString().padStart(2, '0');
        this.secondsElement.textContent = seconds.toString().padStart(2, '0');
        this.millisecondsElement.textContent = milliseconds.toString().padStart(2, '0');
    }

    updateButtonStates() {
        this.startBtn.disabled = this.isRunning;
        this.pauseBtn.disabled = !this.isRunning;
        this.lapBtn.disabled = !this.isRunning;
        
        // Update button text and icons
        if (this.isRunning) {
            this.startBtn.querySelector('.btn-text').textContent = 'Running';
            this.startBtn.querySelector('.btn-icon').textContent = '⏸';
        } else {
            this.startBtn.querySelector('.btn-text').textContent = 'Start';
            this.startBtn.querySelector('.btn-icon').textContent = '▶';
        }
    }

    updateLapList() {
        if (this.lapTimes.length === 0) {
            this.lapList.innerHTML = '<div class="lap-placeholder">No lap times recorded yet</div>';
            return;
        }

        this.lapList.innerHTML = '';
        
        this.lapTimes.forEach((lap, index) => {
            const lapItem = document.createElement('div');
            lapItem.className = 'lap-item';
            
            const lapNumber = document.createElement('span');
            lapNumber.className = 'lap-number';
            lapNumber.textContent = `#${lap.lapNumber}`;
            
            const lapTime = document.createElement('span');
            lapTime.className = 'lap-time';
            lapTime.textContent = this.formatTime(lap.totalTime);
            
            const lapDifference = document.createElement('span');
            lapDifference.className = 'lap-difference';
            
            if (index > 0) {
                const previousLap = this.lapTimes[index - 1];
                const difference = lap.lapTime - previousLap.lapTime;
                
                if (difference > 0) {
                    lapDifference.textContent = `+${this.formatTime(difference)}`;
                    lapDifference.classList.add('positive');
                } else if (difference < 0) {
                    lapDifference.textContent = `${this.formatTime(difference)}`;
                    lapDifference.classList.add('negative');
                } else {
                    lapDifference.textContent = '0.00';
                }
            } else {
                lapDifference.textContent = this.formatTime(lap.lapTime);
            }
            
            lapItem.appendChild(lapNumber);
            lapItem.appendChild(lapTime);
            lapItem.appendChild(lapDifference);
            
            this.lapList.appendChild(lapItem);
        });
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const ms = Math.floor((milliseconds % 1000) / 10);
        
        if (minutes > 0) {
            return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
        } else {
            return `${seconds}.${ms.toString().padStart(2, '0')}`;
        }
    }

    addButtonAnimation(button) {
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }
}

// Initialize the stopwatch when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const stopwatch = new Stopwatch();
    
    // Add some visual feedback for the time display
    const timeDisplay = document.querySelector('.time-display');
    timeDisplay.addEventListener('click', () => {
        timeDisplay.style.transform = 'scale(1.02)';
        setTimeout(() => {
            timeDisplay.style.transform = '';
        }, 200);
    });
    
    // Add hover effects for better interactivity
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            if (!button.disabled) {
                button.style.transform = 'translateY(-2px)';
            }
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.transform = '';
        });
    });
});
