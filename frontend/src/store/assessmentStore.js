import { create } from 'zustand'
import api from '../api/client'

// Pre-mapped options for seeded questions
const OPTION_MAP = {
  "What is 2x if x=5?":            ["10", "8", "12", "25"],
  "Simplify 3a + 2a":               ["5a", "6a", "3a", "2a"],
  "What is the value of x: x+3=7": ["4", "3", "10", "7"],
  "Expand 2(x+3)":                  ["2x+6", "2x+3", "x+6", "4x+6"],
  "Solve: 2x + 4 = 10":            ["3", "4", "7", "2"],
  "Solve: 5x - 5 = 20":            ["5", "3", "4", "25"],
  "What is slope of y=3x+2?":      ["3", "2", "1", "-3"],
  "Unit of force?":                 ["Newton", "Joule", "Watt", "Pascal"],
  "F=ma, if m=5 a=2, F=?":         ["10", "7", "3", "25"],
  "What is inertia?":               [
    "Resistance to change in motion",
    "A type of force",
    "Energy of motion",
    "Rate of acceleration"
  ],
  "Noun for 'happy'?":              ["happiness", "happily", "happier", "happy"],
  "Plural of 'child'?":             ["children", "childs", "childrens", "child"],
  "Past tense of 'go'?":           ["went", "gone", "goed", "going"],
}

function buildOptions(question_text, correct_answer) {
  if (OPTION_MAP[question_text]) return OPTION_MAP[question_text]
  // Dynamic fallback: correct + 3 dummy distractors
  const distractors = ["Option B", "Option C", "Option D"]
  const opts = [correct_answer, ...distractors]
  // Shuffle
  return opts.sort(() => Math.random() - 0.5)
}

const useAssessmentStore = create((set, get) => ({
  assessment:   null,
  questions:    [],
  answers:      {},        // { question_id: selected_answer }
  currentIndex: 0,
  timer:        0,
  timerRef:     null,
  result:       null,
  loading:      false,
  error:        null,

  loadAssessment: async (assessmentId) => {
    set({ loading: true, error: null, answers: {}, currentIndex: 0, result: null, timer: 0 })
    try {
      const res = await api.get(`/api/student/assessment/${assessmentId}`)
      const questions = res.data.questions.map(q => ({
        ...q,
        options: buildOptions(q.question_text, q.correct_answer)
      }))
      set({ assessment: res.data.assessment, questions, loading: false })
    } catch (e) {
      set({ error: e.response?.data?.error ?? 'Failed to load assessment', loading: false })
    }
  },

  selectAnswer: (questionId, answer) => {
    set({ answers: { ...get().answers, [questionId]: answer } })
  },

  goToQuestion: (index) => set({ currentIndex: index }),

  startTimer: () => {
    const ref = setInterval(() => set(s => ({ timer: s.timer + 1 })), 1000)
    set({ timerRef: ref })
  },

  stopTimer: () => {
    const ref = get().timerRef
    if (ref) clearInterval(ref)
    set({ timerRef: null })
  },

  submitAssessment: async (assessmentId) => {
    get().stopTimer()
    set({ loading: true })
    try {
      const res = await api.post(`/api/student/assessment/${assessmentId}/submit`, {
        answers:          get().answers,
        time_spent_mins:  Math.floor(get().timer / 60),
      })
      set({ result: res.data, loading: false })
    } catch (e) {
      set({ error: e.response?.data?.error ?? 'Submit failed', loading: false })
    }
  },

  reset: () => {
    get().stopTimer()
    set({ assessment: null, questions: [], answers: {}, currentIndex: 0, timer: 0, result: null, error: null })
  },
}))

export default useAssessmentStore
