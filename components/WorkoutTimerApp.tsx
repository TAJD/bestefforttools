'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, Timer, Repeat2, Clock, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Update notification helper with better error handling
const requestNotificationPermission = async () => {
  try {
    if (!('Notification' in window)) {
      console.log('Notifications not supported')
      return false
    }

    if (Notification.permission === 'granted') return true
    if (Notification.permission === 'denied') return false

    const permission = await Notification.requestPermission()
    return permission === 'granted'
  } catch (error) {
    console.log('Error requesting notification permission:', error)
    return false
  }
}

const sendNotification = async (title: string, options?: NotificationOptions) => {
  try {
    // Check if we have permission right before sending
    if (!('Notification' in window)) {
      console.log('Notifications not supported')
      return
    }

    // Double check permission status
    if (Notification.permission === 'granted') {
      // Create and show the notification
      const notification = new Notification(title, {
        ...options,
        // Add required notification options
        badge: '/icon-192.png',
        requireInteraction: true,
        silent: false,
      })

      // Log success
      console.log('Notification sent:', title)

      // Optional: Handle notification events
      notification.onclick = () => {
        window.focus()
        notification.close()
      }
    } else {
      console.log('Notification permission not granted')
    }
  } catch (error) {
    console.error('Error sending notification:', error)
  }
}

// Custom hook for handling timer logic
const useTimer = (initialTime: number) => {
  const [time, setTime] = useState(initialTime)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const notifyTimeUp = async () => {
    try {
      // First try to vibrate
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200])
      }

      // Then send notification
      await sendNotification('Timer Complete!', {
        body: 'Your workout timer has finished',
        icon: '/icon-192.png',
      })
    } catch (error) {
      console.error('Error in notifyTimeUp:', error)
    }
  }

  const startTimer = () => {
    if (!isRunning) {
      setIsRunning(true)
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => {
          if (prevTime <= 0) {
            stopTimer()
            // Make sure to call notifyTimeUp after stopping the timer
            setTimeout(notifyTimeUp, 100)
            return 0
          }
          return prevTime - 1
        })
      }, 1000)
    }
  }

  const stopTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsRunning(false)
  }

  const resetTimer = () => {
    stopTimer()
    setTime(initialTime)
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  return { time, isRunning, startTimer, stopTimer, resetTimer, setTime }
}

// Formatter for time display
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Time formatting utilities
const generateTimeOptions = (maxMinutes: number = 60): { value: number; label: string }[] => {
  const options: { value: number; label: string }[] = []

  // Add second options (15s intervals up to 45s)
  for (let i = 15; i <= 45; i += 15) {
    options.push({ value: i, label: `${i} sec` })
  }

  // Add specific minute-second combinations
  const specialTimes = [
    { value: 75, label: '1 min 15 sec' },
    { value: 90, label: '1 min 30 sec' },
    { value: 105, label: '1 min 45 sec' },
    { value: 150, label: '2 min 30 sec' },
  ]

  // Add minute options and insert special times in correct order
  for (let i = 1; i <= maxMinutes; i++) {
    const minutes = i * 60
    options.push({ value: minutes, label: `${i} min` })

    // Add special times after their respective minute marks
    specialTimes.forEach((special) => {
      if (special.value > minutes && special.value < (i + 1) * 60) {
        options.push(special)
      }
    })
  }

  return options
}

// Reusable components
const TimerInput: React.FC<{
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  id: string
}> = ({ label, value, onChange, min = 1, max, id }) => (
  <div className="flex w-full flex-col gap-1 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
    <label htmlFor={id} className="text-sm font-medium dark:text-gray-200">
      {label}
    </label>
    <input
      id={id}
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-20 rounded border p-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
      min={min}
      max={max}
    />
  </div>
)

const TimerControls: React.FC<{
  onStart: () => void
  onStop: () => void
  onReset: () => void
  isRunning: boolean
  onNotificationToggle: () => void
}> = ({
  onStart,
  onStop,
  onReset,
  isRunning,
  onNotificationToggle,
}) => (
  <div className="flex space-x-4">
    <Button variant="outline" onClick={onStart} disabled={isRunning}>
      <Play />
    </Button>
    <Button variant="outline" onClick={onStop} disabled={!isRunning}>
      <Pause />
    </Button>
    <Button variant="outline" onClick={onReset}>
      <RotateCcw />
    </Button>
    <Button variant="outline" onClick={onNotificationToggle}>
      <Bell />
    </Button>
  </div>
)

const TimeInput: React.FC<{
  label: string
  value: number
  onChange: (value: number) => void
  maxMinutes?: number
  id: string
}> = ({ label, value, onChange, maxMinutes = 60, id }) => (
  <div className="flex w-full flex-col gap-1 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
    <label htmlFor={id} className="text-sm font-medium dark:text-gray-200">
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full rounded border p-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
    >
      {generateTimeOptions(maxMinutes).map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
)

const TimerDisplay: React.FC<{
  time: number
  label: string
  subLabel?: string
}> = ({ time, label, subLabel }) => (
  <div className="text-center">
    <h2 className="mb-2 text-xl font-bold dark:text-white sm:text-2xl">{label}</h2>
    <div className="mb-2 font-mono text-4xl dark:text-white sm:text-6xl">{formatTime(time)}</div>
    {subLabel && <div className="mb-4 text-lg dark:text-gray-300">{subLabel}</div>}
  </div>
)

const RepCounter: React.FC<{
  count: number
  onCount: () => void
  isTimerRunning: boolean
}> = ({ count, onCount, isTimerRunning }) => (
  <div className="flex flex-col items-center gap-2">
    <button
      onClick={onCount}
      disabled={!isTimerRunning}
      className={`h-20 w-20 rounded-full text-2xl font-bold transition-all
        ${
          isTimerRunning
            ? 'bg-red-500 text-white hover:bg-red-600 active:scale-95 dark:bg-red-600 dark:hover:bg-red-700'
            : 'cursor-not-allowed bg-gray-300 dark:bg-gray-700'
        }`}
      title={isTimerRunning ? 'Click to count rep' : 'Start timer to count reps'}
    >
      {count}
    </button>
    <span className="text-sm text-gray-600 dark:text-gray-400">
      {isTimerRunning ? 'Tap to count reps' : 'Start timer first'}
    </span>
  </div>
)

const WorkoutTimerApp: React.FC = () => {
  const [timerMode, setTimerMode] = useState<'simple' | 'rounds' | 'emom' | 'tabata'>('simple')

  // Simple Timer State
  const simpleTimer = useTimer(60)

  // Rounds Timer State
  const [totalRounds, setTotalRounds] = useState(5)
  const [currentRound, setCurrentRound] = useState(0)
  const roundTimer = useTimer(60)

  // Updated EMOM Timer State
  const [emomRounds, setEmomRounds] = useState(10)
  const [emomWorkTime, setEmomWorkTime] = useState(45)
  const [emomRestTime, setEmomRestTime] = useState(15)
  const emomTimer = useTimer(emomWorkTime)
  const [currentEmomRound, setCurrentEmomRound] = useState(1)
  const [isEmomWorkPeriod, setIsEmomWorkPeriod] = useState(true)
  const [totalEmomTime, setTotalEmomTime] = useState(0)

  // Tabata Timer State
  const [tabataRounds, setTabataRounds] = useState(8)
  const [workTime, setWorkTime] = useState(20)
  const [restTime, setRestTime] = useState(10)
  const tabataTimer = useTimer(workTime)
  const [currentTabataRound, setCurrentTabataRound] = useState(1)
  const [isTabataWorkPeriod, setIsTabataWorkPeriod] = useState(true)
  const [totalTabataTime, setTotalTabataTime] = useState(0)

  // Add rep counter state
  const [repCount, setRepCount] = useState(0)

  // Request notification permission on mount
  useEffect(() => {
    const checkNotificationPermission = async () => {
    }
    checkNotificationPermission()
  }, [])

  // Updated EMOM Timer Logic
  useEffect(() => {
    if (timerMode === 'emom' && emomTimer.isRunning) {
      if (emomTimer.time <= 0) {
        if (isEmomWorkPeriod) {
          // Switch to rest period
          emomTimer.setTime(emomRestTime)
          setIsEmomWorkPeriod(false)
        } else {
          // End of round
          if (currentEmomRound < emomRounds) {
            // Start next round
            setCurrentEmomRound((prev) => prev + 1)
            emomTimer.setTime(emomWorkTime)
            setIsEmomWorkPeriod(true)
          } else {
            // Workout complete
            emomTimer.stopTimer()
            setCurrentEmomRound(1)
            setIsEmomWorkPeriod(true)
          }
        }
      }
    }
  }, [
    timerMode,
    emomTimer,
    emomRestTime,
    emomWorkTime,
    emomRounds,
    currentEmomRound,
    isEmomWorkPeriod,
  ])

  // Calculate total EMOM time whenever settings change
  useEffect(() => {
    const roundTime = emomWorkTime + emomRestTime
    setTotalEmomTime(roundTime * emomRounds)
  }, [emomRounds, emomWorkTime, emomRestTime])

  // Tabata Timer Logic
  useEffect(() => {
    if (timerMode === 'tabata') {
      if (tabataTimer.time <= 0) {
        if (isTabataWorkPeriod) {
          // Switch to rest
          tabataTimer.setTime(restTime)
          setIsTabataWorkPeriod(false)
        } else {
          // Start next round or complete
          if (currentTabataRound < tabataRounds) {
            tabataTimer.setTime(workTime)
            setCurrentTabataRound((prev) => prev + 1)
            setIsTabataWorkPeriod(true)
          } else {
            tabataTimer.stopTimer()
          }
        }
      }
    }
  }, [
    timerMode,
    tabataTimer,
    restTime,
    workTime,
    tabataRounds,
    currentTabataRound,
    isTabataWorkPeriod,
  ])

  // Calculate total Tabata time whenever settings change
  useEffect(() => {
    const roundTime = workTime + restTime
    setTotalTabataTime(roundTime * tabataRounds)
  }, [workTime, restTime, tabataRounds])

  // Add reset handlers for each timer mode
  const resetSimpleTimer = () => {
    simpleTimer.resetTimer()
    simpleTimer.setTime(60) // Reset to default time
    setRepCount(0) // Reset rep count
  }

  const resetRoundsTimer = () => {
    roundTimer.resetTimer()
    setTotalRounds(5)
    setCurrentRound(0)
    roundTimer.setTime(60)
    setRepCount(0) // Reset rep count
  }

  const resetEmomTimer = () => {
    emomTimer.resetTimer()
    setEmomRounds(10)
    setEmomWorkTime(45)
    setEmomRestTime(15)
    setCurrentEmomRound(1)
    setIsEmomWorkPeriod(true)
    emomTimer.setTime(45) // Reset to default work time
    setRepCount(0) // Reset rep count
  }

  const resetTabataTimer = () => {
    tabataTimer.resetTimer()
    setTabataRounds(8)
    setWorkTime(20)
    setRestTime(10)
    setCurrentTabataRound(1)
    setIsTabataWorkPeriod(true)
    tabataTimer.setTime(20) // Reset to default work time
    setRepCount(0) // Reset rep count
  }

  // Update renderTimerContent to accept reset handler
  const renderTimerContent = (
    timer: ReturnType<typeof useTimer>,
    settings: React.ReactNode,
    display: { label: string; subLabel?: string },
    resetHandler: () => void // Add reset handler parameter
  ) => (
    <div className="flex flex-col items-center space-y-4">
      <TimerDisplay time={timer.time} label={display.label} subLabel={display.subLabel} />
      <RepCounter
        count={repCount}
        onCount={() => setRepCount((prev) => prev + 1)}
        isTimerRunning={timer.isRunning}
      />
      <TimerControls
        onStart={timer.startTimer}
        onStop={timer.stopTimer}
        onReset={resetHandler}
        isRunning={timer.isRunning}
        onNotificationToggle={requestNotificationPermission}
      />
      <div className="mt-4 grid w-full gap-4 sm:grid-cols-2 md:grid-cols-3">{settings}</div>
    </div>
  )

  // Modify the renderTimer function to use the new reset handlers
  const renderTimer = () => {
    switch (timerMode) {
      case 'simple':
        return renderTimerContent(
          simpleTimer,
          <TimeInput
            label="Set Time"
            value={simpleTimer.time}
            onChange={simpleTimer.setTime}
            id="simpleTime"
            maxMinutes={30}
          />,
          { label: 'Timer' },
          resetSimpleTimer // Pass the reset handler
        )

      case 'rounds':
        return renderTimerContent(
          roundTimer,
          <>
            <TimerInput
              label="Total Rounds"
              value={totalRounds}
              onChange={setTotalRounds}
              id="totalRounds"
              max={20}
            />
            <TimeInput
              label="Round Time"
              value={roundTimer.time}
              onChange={roundTimer.setTime}
              id="roundTime"
              maxMinutes={10}
            />
          </>,
          { label: 'Rounds Timer', subLabel: `Round: ${currentRound}/${totalRounds}` },
          resetRoundsTimer // Pass the reset handler
        )

      case 'emom':
        return renderTimerContent(
          emomTimer,
          <>
            <TimerInput
              label="Rounds"
              value={emomRounds}
              onChange={setEmomRounds}
              id="emomRounds"
              max={20}
            />
            <TimeInput
              label="Work Time"
              value={emomWorkTime}
              onChange={(val) => {
                setEmomWorkTime(val)
                if (!emomTimer.isRunning) emomTimer.setTime(val)
              }}
              id="emomWorkTime"
              maxMinutes={1}
            />
            <TimeInput
              label="Rest Time"
              value={emomRestTime}
              onChange={setEmomRestTime}
              id="emomRestTime"
              maxMinutes={1}
            />
          </>,
          {
            label: 'EMOM Timer',
            subLabel: `Round ${currentEmomRound}/${emomRounds} | ${
              isEmomWorkPeriod ? 'Work' : 'Rest'
            } | Total: ${formatTime(totalEmomTime)}`,
          },
          resetEmomTimer // Pass the reset handler
        )

      case 'tabata':
        return renderTimerContent(
          tabataTimer,
          <>
            <TimerInput
              label="Total Rounds"
              value={tabataRounds}
              onChange={setTabataRounds}
              id="tabataRounds"
              max={20}
            />
            <TimeInput
              label="Work Time"
              value={workTime}
              onChange={setWorkTime}
              id="tabataWork"
              maxMinutes={1}
            />
            <TimeInput
              label="Rest Time"
              value={restTime}
              onChange={setRestTime}
              id="tabataRest"
              maxMinutes={1}
            />
          </>,
          {
            label: 'Tabata Timer',
            subLabel: `Round: ${currentTabataRound}/${tabataRounds} | ${
              isTabataWorkPeriod ? 'Work' : 'Rest'
            } | Total: ${formatTime(totalTabataTime)}`,
          },
          resetTabataTimer // Pass the reset handler
        )

      default:
        return null
    }
  }

  return (
    <div className="mx-auto max-w-[95%] rounded-lg bg-white p-4 shadow-lg dark:bg-gray-800 sm:max-w-md sm:p-6">
      <div className="mb-4 grid grid-cols-2 justify-center gap-2 sm:mb-6 sm:flex sm:flex-wrap">
        {[
          { mode: 'simple', icon: Timer, label: 'Timer' },
          { mode: 'rounds', icon: Repeat2, label: 'Rounds' },
          { mode: 'emom', icon: Clock, label: 'EMOM' },
          { mode: 'tabata', icon: Clock, label: 'Tabata' },
        ].map(({ mode, icon: Icon, label }) => (
          <button
            key={mode}
            onClick={() => setTimerMode(mode as typeof timerMode)}
            className={`flex w-full items-center justify-center rounded p-2
              ${
                timerMode === mode
                  ? 'bg-blue-500 text-white dark:bg-blue-600'
                  : 'bg-gray-200 dark:bg-gray-700 dark:text-gray-200'
              }
              transition-opacity hover:opacity-90`}
          >
            <Icon className="mr-2 h-4 w-4" /> {label}
          </button>
        ))}
      </div>
      {renderTimer()}
    </div>
  )
}

export default WorkoutTimerApp
