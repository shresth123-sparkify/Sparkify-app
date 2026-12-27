import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'

import {
  getDefaultGoal,
  getSampleSessions,
  getSchoolTasks,
  getStarterTasks,
  getStudySubjects,
  startOfDay,
  type Session,
  type Task,
} from '@/data/productivity'
import { usePersistentState } from '@/hooks/usePersistentState'

import { alertsSupported, ensureNotifyPermission, scheduleTimerAlerts } from './notify'
import * as T from './timer'

/**
 * Everything the Productivity tab and its pages share: tasks, focus sessions,
 * the daily goal and the running timer. The student's own data is saved on the
 * phone; school work and the sample sessions come from `src/data/productivity.ts`.
 */

export type WeekDay = { label: string; minutes: number; isToday: boolean; future: boolean }
export type TaskDraft = Pick<Task, 'title' | 'subject' | 'due' | 'important'>

/** Older saved prefs have no `lengths`; read them through `lengthsFrom`. */
type Prefs = { mode: T.TimerMode; subject: string; lengths?: T.Lengths }

/** A short message at the foot of the page, with an optional action such as Undo. */
export type Notice = { id: number; text: string; action?: { label: string; run: () => void }; stays?: number }

type Value = {
  subjects: string[]
  /** Not done yet: school work by due date, then own tasks (starred first) */
  openTasks: Task[]
  doneTasks: Task[]
  toggleTask: (id: string) => void
  addTask: (draft: TaskDraft) => void
  updateTask: (id: string, draft: TaskDraft) => void
  deleteTask: (id: string) => void
  /** Clears every finished task from the list, with Undo. */
  clearDone: () => void

  sessions: Session[]
  todayMinutes: number
  /** Monday to Sunday of this week */
  week: WeekDay[]
  goal: number
  setGoal: (minutes: number) => void

  prefs: Prefs
  /** The Pomodoro lengths the next session will use */
  lengths: T.Lengths
  setLengths: (lengths: T.Lengths) => void
  setMode: (mode: T.TimerMode) => void
  setSubject: (subject: string) => void
  timer: T.TimerState
  /** Current time, ticking twice a second while the timer runs */
  now: number
  /** Start (or resume) a session; `subject` starts one on that subject, e.g. from a task */
  startTimer: (subject?: string) => void
  pauseTimer: () => void
  resumeTimer: () => void
  /** Ends the session and saves its focus time (a minute or more), with Undo offered in a notice */
  stopTimer: () => void
  focusOpen: boolean
  setFocusOpen: (open: boolean) => void

  notice: Notice | null
  dismissNotice: () => void
  /** True when the phone refused to save; changes since then will be lost when the app closes */
  saveFailed: boolean
}

const Ctx = createContext<Value | null>(null)

const KEY = 'spdash.productivity'
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** The current time, read only inside event handlers (kept out of render for React Compiler). */
const clockNow = () => Date.now()

export function ProductivityProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => Date.now())
  const subjects = getStudySubjects()

  const [ownTasks, setOwnTasks, , f1] = usePersistentState<Task[]>(`${KEY}.tasks`, () => getStarterTasks(new Date()))
  const [schoolDone, setSchoolDone, , f2] = usePersistentState<string[]>(`${KEY}.schoolDone`, () => [])
  // School tasks the student cleared off the done list (they stay done; the school owns them).
  const [schoolCleared, setSchoolCleared, , f7] = usePersistentState<string[]>(`${KEY}.schoolCleared`, () => [])
  const [savedSessions, setSavedSessions, , f3] = usePersistentState<Session[]>(`${KEY}.sessions`, () => [])
  const [goal, setGoal, , f4] = usePersistentState<number>(`${KEY}.goal`, getDefaultGoal)
  const [prefs, setPrefs, , f5] = usePersistentState<Prefs>(`${KEY}.prefs`, () => ({ mode: 'pomodoro', subject: subjects[0] }))
  const [timer, setTimer, , f6] = usePersistentState<T.TimerState>(`${KEY}.timer`, () => ({ status: 'idle' }))
  const saveFailed = f1 || f2 || f3 || f4 || f5 || f6 || f7
  const [focusOpen, setFocusOpen] = useState(false)

  const [notice, setNotice] = useState<Notice | null>(null)
  const nextNotice = useRef(0)
  const showNotice = (text: string, action?: Notice['action'], stays?: number) =>
    setNotice({ id: ++nextNotice.current, text, action, stays })
  const dismissNotice = () => setNotice(null)

  // Alerts for when the round or break ends, kept in step with the timer (none while paused or idle).
  useEffect(() => {
    scheduleTimerAlerts(timer.status === 'idle' ? null : timer, Date.now())
  }, [timer])
  // Say once per launch if alerts can't be shown, so a silent round end isn't a surprise.
  const toldNoAlerts = useRef(false)

  // While the timer runs, tick and move a Pomodoro on to its break (or the next round) on time.
  const running = timer.status === 'running'
  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    if (!running) return
    const id = setInterval(tick, 500)
    return () => clearInterval(id)
  }, [running])
  // Coming back to the app (perhaps the next day) catches up at once.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setNow(Date.now())
    })
    return () => sub.remove()
  }, [])

  useEffect(() => {
    if (timer.status !== 'running' || timer.mode !== 'pomodoro') return
    const { timer: next, finished } = T.advance(timer, now)
    if (next !== timer) {
      if (finished.length) setSavedSessions((prev) => [...prev, ...finished])
      setTimer(next)
    }
  }, [now, timer, setTimer, setSavedSessions])

  const lengths = prefs.lengths ?? T.DEFAULT_LENGTHS
  const startTimer = (subject?: string) => {
    if (subject) setPrefs((p) => ({ ...p, subject }))
    setTimer((t) =>
      t.status === 'idle' ? T.start(prefs.mode, subject ?? prefs.subject, Date.now(), lengths) : T.resume(t, Date.now()),
    )
    setFocusOpen(true)
    if (alertsSupported && prefs.mode === 'pomodoro' && !toldNoAlerts.current) {
      ensureNotifyPermission().then((ok) => {
        if (ok || toldNoAlerts.current) return
        toldNoAlerts.current = true
        showNotice("Notifications are off, so you won't get an alert when a round ends. Turn them on in your phone's Settings.")
      })
    }
  }
  const pauseTimer = () => setTimer((t) => (t.status === 'running' ? T.pause(t, Date.now()) : t))
  const resumeTimer = () => setTimer((t) => (t.status === 'paused' ? T.resume(t, Date.now()) : t))
  const stopTimer = () => {
    if (timer.status === 'idle') return
    const before = timer
    const done = T.stop(timer, clockNow())
    if (done) setSavedSessions((prev) => [...prev, done])
    setTimer({ status: 'idle' })
    setFocusOpen(false)
    showNotice(done ? `Ended · saved ${done.minutes} min of ${done.subject}` : 'Ended · under a minute, nothing saved', {
      label: 'Undo',
      // Put the timer back as it was (a running one carries on) and take the saved minutes off again.
      run: () => {
        if (done) setSavedSessions((prev) => prev.filter((s) => !(s.startedAt === done.startedAt && s.subject === done.subject)))
        setTimer(before)
        setNotice(null)
      },
    })
  }

  // Tasks
  const today = new Date(now)
  const todayStart = startOfDay(today)
  const school = getSchoolTasks(new Date(todayStart))
  const allTasks = [
    ...school
      .filter((t) => !(schoolDone.includes(t.id) && schoolCleared.includes(t.id)))
      .map((t) => ({ ...t, done: schoolDone.includes(t.id) })),
    ...ownTasks,
  ]
  const order = (t: Task) => [t.school ? 0 : 1, t.important ? 0 : 1, t.due ?? Infinity] as const
  const openTasks = allTasks
    .filter((t) => !t.done)
    .sort((a, b) => {
      const x = order(a)
      const y = order(b)
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
    })
  const doneTasks = allTasks.filter((t) => t.done)

  const toggleTask = (id: string) => {
    if (school.some((t) => t.id === id)) {
      setSchoolDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    } else {
      setOwnTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
    }
  }
  const addTask = (d: TaskDraft) =>
    setOwnTasks((prev) => [...prev, { ...d, id: `own-${Date.now()}`, done: false, school: null }])
  const updateTask = (id: string, d: TaskDraft) =>
    setOwnTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...d } : t)))
  const deleteTask = (id: string) => {
    const index = ownTasks.findIndex((t) => t.id === id)
    if (index < 0) return
    const task = ownTasks[index]
    setOwnTasks((prev) => prev.filter((t) => t.id !== id))
    showNotice(`Deleted "${task.title}"`, {
      label: 'Undo',
      run: () => {
        setOwnTasks((prev) => [...prev.slice(0, index), task, ...prev.slice(index)])
        setNotice(null)
      },
    })
  }

  /**
   * Clears every finished task: the student's own are deleted, school work is
   * only taken off the list (the school owns it). Undo puts both back without
   * touching anything added meanwhile.
   */
  const clearDone = () => {
    const ownDone = ownTasks.filter((t) => t.done)
    const schoolIds = school.filter((t) => schoolDone.includes(t.id) && !schoolCleared.includes(t.id)).map((t) => t.id)
    const count = ownDone.length + schoolIds.length
    if (count === 0) return
    setOwnTasks((prev) => prev.filter((t) => !t.done))
    setSchoolCleared((prev) => [...prev, ...schoolIds])
    showNotice(
      `Cleared ${count} done ${count === 1 ? 'task' : 'tasks'}`,
      {
        label: 'Undo',
        run: () => {
          setOwnTasks((prev) => [...ownDone.filter((t) => !prev.some((p) => p.id === t.id)), ...prev])
          setSchoolCleared((prev) => prev.filter((id) => !schoolIds.includes(id)))
          setNotice(null)
        },
      },
      10_000,
    )
  }

  // Sessions and the week
  const sessions = [...getSampleSessions(new Date(todayStart)), ...savedSessions]
  // The running session counts towards today as it happens.
  const live = timer.status !== 'idle' && timer.phase === 'focus' ? Math.floor(T.elapsed(timer, now) / 60_000) : 0
  const minutesOn = (dayStart: number) =>
    sessions.filter((s) => s.startedAt >= dayStart && s.startedAt < dayStart + 86_400_000).reduce((n, s) => n + s.minutes, 0)
  const todayMinutes = minutesOn(todayStart) + live
  const monday = startOfDay(today, -((today.getDay() + 6) % 7))
  const week: WeekDay[] = DAY_LABELS.map((label, i) => {
    const start = startOfDay(new Date(monday), i)
    const isToday = start === todayStart
    return { label, minutes: isToday ? todayMinutes : minutesOn(start), isToday, future: start > todayStart }
  })

  const value: Value = {
    subjects,
    openTasks,
    doneTasks,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    clearDone,
    sessions,
    todayMinutes,
    week,
    goal,
    setGoal,
    prefs,
    lengths,
    setLengths: (l) => setPrefs((p) => ({ ...p, lengths: l })),
    setMode: (mode) => setPrefs((p) => ({ ...p, mode })),
    setSubject: (subject) => setPrefs((p) => ({ ...p, subject })),
    timer,
    now,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    focusOpen,
    setFocusOpen,
    notice,
    dismissNotice,
    saveFailed,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useProductivity() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProductivity must be used inside ProductivityProvider')
  return v
}
