let currentTime = 0
let isRunning = false
let intervalId = null

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

function broadcastTime() {
  self.clients.matchAll().then((clients) => {
    clients.forEach((client) => {
      client.postMessage({ type: 'TIMER_UPDATE', time: currentTime })
    })
  })
}

function startTimer() {
  if (!isRunning) {
    isRunning = true
    intervalId = setInterval(() => {
      if (currentTime > 0) {
        currentTime--
      }
      broadcastTime()
    }, 1000)
  }
}

function stopTimer() {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
  isRunning = false
  broadcastTime()
}

self.addEventListener('message', (event) => {
  const { type, payload } = event.data || {}
  if (type === 'START_TIMER') {
    currentTime = payload?.initialTime || 60
    startTimer()
  }
  if (type === 'STOP_TIMER') {
    stopTimer()
  }
  if (type === 'RESET_TIMER') {
    stopTimer()
    currentTime = payload?.initialTime || 60
    broadcastTime()
  }
  if (type === 'SET_TIME') {
    currentTime = payload?.time || 60
    broadcastTime()
  }
})
