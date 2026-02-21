import { useState, useEffect, useCallback } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  parseISO,
  isToday,
  isPast,
  startOfDay,
} from 'date-fns'
import Login, { getStoredUser, logout } from './pages/Login'
import CompletionScore from './components/CompletionScore'
import BottomNav from './components/BottomNav'
import './App.css'

const STORAGE_KEY = 'taskmate-tasks'

function App() {
  const [user, setUser] = useState(getStoredUser)
  const [tasks, setTasks] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [activeTab, setActiveTab] = useState('calendar')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch (e) {
      console.warn('Could not save tasks', e)
    }
  }, [tasks])

  const getTasksForDate = useCallback(
    (date) =>
      tasks.filter((t) => {
        const d = parseISO(t.deadline)
        return isSameDay(d, date)
      }),
    [tasks]
  )

  const getDatesWithTasks = useCallback(() => {
    const dates = new Set()
    tasks.forEach((t) => {
      dates.add(format(parseISO(t.deadline), 'yyyy-MM-dd'))
    })
    return dates
  }, [tasks])

  const completedTasks = tasks.filter((t) => t.completed)
  const upcomingTasks = tasks
    .filter((t) => !t.completed && parseISO(t.deadline) >= startOfDay(new Date()))
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
  const doneTasks = [...completedTasks].sort(
    (a, b) => new Date(b.deadline) - new Date(a.deadline)
  )

  const addTask = (task) => {
    setTasks((prev) => [...prev, { ...task, id: crypto.randomUUID() }])
    setShowModal(false)
    setEditingTask(null)
  }

  const updateTask = (task) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...task } : t))
    )
    setShowModal(false)
    setEditingTask(null)
  }

  const toggleComplete = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    )
  }

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const openAddTask = (date) => {
    setEditingTask(null)
    setSelectedDate(date)
    setShowModal(true)
  }

  const openEditTask = (task) => {
    setEditingTask(task)
    setSelectedDate(parseISO(task.deadline))
    setShowModal(true)
  }

  const handleLogout = () => {
    logout()
    setUser(null)
  }

  if (!user) {
    return <Login onLogin={setUser} />
  }

  const datesWithTasks = getDatesWithTasks()
  const displayedTasks = getTasksForDate(selectedDate)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = []
  let day = calendarStart
  while (day <= calendarEnd) {
    days.push(day)
    day = addDays(day, 1)
  }

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">✓</span>
            <div>
              <span className="logo-text">Task Mate</span>
              <span className="logo-user">Hi, {user.name}</span>
            </div>
          </div>
          <div className="header-actions">
            <button
              className="add-task-btn"
              onClick={() => openAddTask(selectedDate)}
              aria-label="Add task"
            >
              +
            </button>
            <button
              className="logout-btn"
              onClick={handleLogout}
              aria-label="Log out"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="score-row">
          <CompletionScore
            completed={completedTasks.length}
            total={tasks.length}
          />
        </div>

        {activeTab === 'calendar' && (
          <>
            <section className="calendar-section">
              <div className="calendar-header">
                <span className="calendar-month">
                  {format(currentMonth, 'MMMM yyyy')}
                </span>
                <div className="calendar-nav">
                  <button
                    className="calendar-nav-btn"
                    onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                    aria-label="Previous month"
                  >
                    ‹
                  </button>
                  <button
                    className="calendar-nav-btn"
                    onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                    aria-label="Next month"
                  >
                    ›
                  </button>
                </div>
              </div>
              <div className="calendar-grid">
                {weekDays.map((d) => (
                  <div key={d} className="calendar-weekday">
                    {d}
                  </div>
                ))}
                {days.map((d) => {
                  const dateStr = format(d, 'yyyy-MM-dd')
                  const hasTasks = datesWithTasks.has(dateStr)
                  const isOtherMonth = !isSameMonth(d, currentMonth)
                  const isSelected = isSameDay(d, selectedDate)
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      className={`calendar-day ${isOtherMonth ? 'other-month' : ''} ${isToday(d) ? 'today' : ''} ${isSelected ? 'selected' : ''} ${hasTasks ? 'has-tasks' : ''}`}
                      onClick={() => setSelectedDate(d)}
                    >
                      {format(d, 'd')}
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="tasks-section">
              <div className="tasks-header">
                <h2 className="tasks-title">
                  Tasks for {format(selectedDate, 'EEE, MMM d')}
                </h2>
                <span className="task-count">{displayedTasks.length}</span>
              </div>
              <div className="task-list">
                {displayedTasks.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <p>No tasks for this day</p>
                    <button
                      className="empty-state-btn"
                      onClick={() => openAddTask(selectedDate)}
                    >
                      Add your first task
                    </button>
                  </div>
                ) : (
                  displayedTasks
                    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
                    .map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={() => toggleComplete(task.id)}
                        onClick={() => openEditTask(task)}
                        onDelete={() => deleteTask(task.id)}
                      />
                    ))
                )}
              </div>
            </section>
          </>
        )}

        {activeTab === 'upcoming' && (
          <section className="tasks-section full-width">
            <div className="tasks-header">
              <h2 className="tasks-title">Upcoming Tasks</h2>
              <span className="task-count">{upcomingTasks.length}</span>
            </div>
            <div className="task-list">
              {upcomingTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">⏳</div>
                  <p>No upcoming tasks</p>
                  <button
                    className="empty-state-btn"
                    onClick={() => openAddTask(new Date())}
                  >
                    Add a task
                  </button>
                </div>
              ) : (
                upcomingTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => toggleComplete(task.id)}
                    onClick={() => openEditTask(task)}
                    onDelete={() => deleteTask(task.id)}
                  />
                ))
              )}
            </div>
          </section>
        )}

        {activeTab === 'completed' && (
          <section className="tasks-section full-width">
            <div className="tasks-header">
              <h2 className="tasks-title">Completed Tasks</h2>
              <span className="task-count task-count-done">{doneTasks.length}</span>
            </div>
            <div className="task-list">
              {doneTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">✓</div>
                  <p>No completed tasks yet</p>
                  <p className="empty-state-hint">Complete tasks to see them here</p>
                </div>
              ) : (
                doneTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => toggleComplete(task.id)}
                    onClick={() => openEditTask(task)}
                    onDelete={() => deleteTask(task.id)}
                  />
                ))
              )}
            </div>
          </section>
        )}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {showModal && (
        <TaskModal
          editingTask={editingTask}
          defaultDate={selectedDate}
          onSave={editingTask ? updateTask : addTask}
          onDelete={editingTask ? () => deleteTask(editingTask.id) : null}
          onClose={() => {
            setShowModal(false)
            setEditingTask(null)
          }}
        />
      )}
    </div>
  )
}

function TaskItem({ task, onToggle, onClick, onDelete }) {
  const deadline = parseISO(task.deadline)
  const isOverdue =
    !task.completed &&
    isPast(deadline) &&
    format(deadline, 'yyyy-MM-dd') !== format(new Date(), 'yyyy-MM-dd')

  return (
    <div
      className={`task-item ${task.completed ? 'completed' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <button
        type="button"
        className="task-checkbox"
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {task.completed && (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </button>
      <div className="task-content">
        <div className="task-title">{task.title}</div>
        <div className={`task-deadline ${isOverdue ? 'overdue' : ''}`}>
          🕐 {format(deadline, 'MMM d, h:mm a')}
        </div>
      </div>
    </div>
  )
}

function TaskModal({ editingTask, defaultDate, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState(editingTask?.title ?? '')
  const [date, setDate] = useState(
    editingTask
      ? format(parseISO(editingTask.deadline), 'yyyy-MM-dd')
      : format(defaultDate, 'yyyy-MM-dd')
  )
  const [time, setTime] = useState(
    editingTask ? format(parseISO(editingTask.deadline), 'HH:mm') : '09:00'
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    const deadline = new Date(`${date}T${time}`)
    if (!title.trim()) return
    if (editingTask) {
      onSave({ ...editingTask, title: title.trim(), deadline: deadline.toISOString() })
    } else {
      onSave({
        title: title.trim(),
        deadline: deadline.toISOString(),
        completed: false,
      })
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="modal-title" className="modal-title">
            {editingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="task-title">
              Task name
            </label>
            <input
              id="task-title"
              type="text"
              className="form-input"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="task-date">
              Deadline date
            </label>
            <input
              id="task-date"
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="task-time">
              Deadline time
            </label>
            <input
              id="task-time"
              type="time"
              className="form-input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          <button type="submit" className="submit-btn">
            {editingTask ? 'Save changes' : 'Add task'}
          </button>
          {onDelete && (
            <button
              type="button"
              className="delete-task-btn"
              onClick={() => {
                onDelete()
                onClose()
              }}
            >
              Delete task
            </button>
          )}
        </form>
      </div>
    </div>
  )
}

export default App
