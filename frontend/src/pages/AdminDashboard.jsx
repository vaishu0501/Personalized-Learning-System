import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Users, ShieldAlert, BookOpen, Plus, Trash2, Link, AlertCircle, CheckCircle2, UserPlus } from 'lucide-react'
import api from '../api/client'
import StatCard from '../components/StatCard'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const location = useLocation()

  // Dashboard Stats
  const [stats, setStats] = useState({ total_students: 0, total_teachers: 0, total_subjects: 0 })

  // Tabs: users | subjects | assignments
  const [activeTab, setActiveTab] = useState('users')

  useEffect(() => {
    if (location.pathname.includes('/users')) {
      setActiveTab('users')
    } else if (location.pathname.includes('/subjects')) {
      setActiveTab('subjects')
    }
  }, [location.pathname])

  // Lists
  const [users, setUsers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [assignments, setAssignments] = useState([])

  // Filters
  const [roleFilter, setRoleFilter] = useState('all')

  // Form State: Add Subject
  const [showSubjectForm, setShowSubjectForm] = useState(false)
  const [subjectName, setSubjectName] = useState('')
  const [subjectDesc, setSubjectDesc] = useState('')
  const [subjectMarks, setSubjectMarks] = useState(100)
  const [subjectSuccess, setSubjectSuccess] = useState('')
  const [subjectError, setSubjectError] = useState('')

  // Form State: Assign Class
  const [teacherId, setTeacherId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [assignSubjectId, setAssignSubjectId] = useState('')
  const [assignSuccess, setAssignSuccess] = useState('')
  const [assignError, setAssignError] = useState('')
  const [assigning, setAssigning] = useState(false)

  // Confirm Modal States
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    variant: 'indigo',
  })

  // Load overall counts
  const loadStats = async () => {
    try {
      const res = await api.get('/api/admin/stats')
      setStats(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  // Load Users data
  const loadUsers = async () => {
    try {
      const res = await api.get('/api/admin/users')
      setUsers(res.data.users ?? [])
    } catch (err) {
      setError('Failed to load users list.')
    }
  }

  // Load Subjects data
  const loadSubjects = async () => {
    try {
      const res = await api.get('/api/admin/subjects')
      setSubjects(res.data.subjects ?? [])
    } catch (err) {
      setError('Failed to load subjects.')
    }
  }

  // Load Assignments data
  const loadAssignments = async () => {
    try {
      const res = await api.get('/api/admin/assignments')
      setAssignments(res.data.assignments ?? [])
    } catch (err) {
      console.error(err)
    }
  }

  const loadAllData = async () => {
    setLoading(true)
    setError('')
    try {
      await Promise.all([loadStats(), loadUsers(), loadSubjects(), loadAssignments()])
    } catch (err) {
      setError('An error occurred loading admin dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  // Action: Add Subject
  const handleAddSubject = async (e) => {
    e.preventDefault()
    if (!subjectName.trim()) return

    setSubjectSuccess('')
    setSubjectError('')

    try {
      await api.post('/api/admin/subjects', {
        name: subjectName,
        description: subjectDesc,
        total_marks: subjectMarks
      })
      setSubjectSuccess('Subject added successfully!')
      setSubjectName('')
      setSubjectDesc('')
      setSubjectMarks(100)
      setShowSubjectForm(false)
      // Reload subjects list & counts
      await Promise.all([loadSubjects(), loadStats()])
    } catch (err) {
      setSubjectError(err.response?.data?.error || 'Failed to create subject.')
    }
  }

  // Action: Assign Class Connection
  const handleAssignClass = async (e) => {
    e.preventDefault()
    if (!teacherId || !studentId || !assignSubjectId) return

    setAssignSuccess('')
    setAssignError('')
    setAssigning(true)

    try {
      await api.post('/api/admin/assign', {
        teacher_id: teacherId,
        student_id: studentId,
        subject_id: assignSubjectId
      })
      setAssignSuccess('Teacher-Student-Subject assignment completed successfully!')
      setTeacherId('')
      setStudentId('')
      setAssignSubjectId('')
      // Reload assignments table
      await loadAssignments()
    } catch (err) {
      setAssignError(err.response?.data?.error || 'Failed to create assignment.')
    } finally {
      setAssigning(false)
    }
  }

  // Action: Delete User Confirm Modal Trigger
  const triggerDeleteUser = (userToDelete) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete User Account',
      message: `Are you sure you want to permanently delete user "${userToDelete.name}" (${userToDelete.email})? This action is irreversible.`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.delete(`/api/admin/users/${userToDelete.id}`)
          // Reload dashboard data
          await Promise.all([loadUsers(), loadStats()])
        } catch (err) {
          alert(err.response?.data?.error || 'Failed to delete user.')
        }
      }
    })
  }

  // Action: Delete Subject Confirm Modal Trigger
  const triggerDeleteSubject = (subjToDelete) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Subject',
      message: `Are you sure you want to delete the subject "${subjToDelete.name}"? All related modules and assessments will be deleted as well.`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.delete(`/api/admin/subjects/${subjToDelete.id}`)
          // Reload
          await Promise.all([loadSubjects(), loadStats()])
        } catch (err) {
          alert(err.response?.data?.error || 'Failed to delete subject.')
        }
      }
    })
  }

  if (loading) {
    return <LoadingSpinner fullPage />
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center max-w-lg mx-auto">
          <AlertCircle className="mx-auto text-red-500 mb-3" size={36} />
          <h3 className="font-display text-base font-bold text-red-800 mb-1">Admin Dashboard Error</h3>
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <button
            onClick={loadAllData}
            className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            Retry Loading
          </button>
        </div>
      </div>
    )
  }

  // Filter users based on role dropdown
  const filteredUsers = users.filter((u) => roleFilter === 'all' || u.role === roleFilter)

  // Split lists for Assignments select dropdowns
  const teacherOptions = users.filter((u) => u.role === 'teacher')
  const studentOptions = users.filter((u) => u.role === 'student')

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4 md:p-6 pb-24 lg:pb-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="font-display text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          Admin Control Center
        </h2>
        <p className="text-slate-500 text-sm font-medium mt-1">
          Manage system users, construct curriculum subjects, and tie teacher class assignments.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard icon={Users} label="Total Students" value={stats.total_students} color="indigo" />
        <StatCard icon={UserPlus} label="Total Teachers" value={stats.total_teachers} color="emerald" />
        <StatCard icon={BookOpen} label="Total Subjects" value={stats.total_subjects} color="cyan" />
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-100 flex gap-6">
        {['users', 'subjects', 'assignments'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-4 text-sm font-bold uppercase tracking-wider transition-all relative
              ${activeTab === tab
                ? 'text-indigo-600 font-extrabold'
                : 'text-slate-400 hover:text-slate-600'}`}
          >
            {tab}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        
        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center gap-4 flex-wrap">
              <h3 className="font-display text-base font-bold text-slate-800">
                System Accounts ({filteredUsers.length})
              </h3>
              
              {/* Role filter dropdown */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-600 focus:outline-none"
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="teacher">Teachers</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
              {filteredUsers.length === 0 ? (
                <EmptyState title="No Users Found" description="There are no users matching this role filter." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Name</th>
                        <th className="py-4 px-6">Email</th>
                        <th className="py-4 px-6 text-center">Role</th>
                        <th className="py-4 px-6 text-center">Joined Date</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm font-medium text-slate-700">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <span className="font-semibold text-slate-800">{user.name}</span>
                          </td>
                          <td className="py-4 px-6 text-slate-500 font-mono text-xs">{user.email}</td>
                          <td className="py-4 px-6 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                              ${user.role === 'admin'
                                ? 'bg-amber-100 text-amber-700'
                                : user.role === 'teacher'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-indigo-100 text-indigo-700'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-center text-slate-400 text-xs">
                            {new Date(user.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => triggerDeleteUser(user)}
                              className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all active:scale-95"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBJECTS TAB */}
        {activeTab === 'subjects' && (
          <div className="space-y-6">
            
            {/* Header + Add Button */}
            <div className="flex justify-between items-center gap-4 flex-wrap">
              <h3 className="font-display text-base font-bold text-slate-800">
                Current Curriculum
              </h3>
              <button
                onClick={() => {
                  setShowSubjectForm(!showSubjectForm)
                  setSubjectSuccess('')
                  setSubjectError('')
                }}
                className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow"
              >
                <Plus size={14} /> Add Subject
              </button>
            </div>

            {/* Inline add form */}
            {showSubjectForm && (
              <form onSubmit={handleAddSubject} className="bg-slate-50 border border-slate-200/50 p-6 rounded-2xl max-w-xl space-y-4 animate-fade-in">
                <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">New Subject</h4>
                
                {subjectError && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs font-medium rounded-lg">
                    {subjectError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject Name</label>
                    <input
                      type="text"
                      placeholder="e.g. History"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Marks</label>
                    <input
                      type="number"
                      value={subjectMarks}
                      onChange={(e) => setSubjectMarks(parseInt(e.target.value) || 100)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Short course description..."
                    value={subjectDesc}
                    onChange={(e) => setSubjectDesc(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowSubjectForm(false)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Create Subject
                  </button>
                </div>
              </form>
            )}

            {/* Subjects Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.length === 0 ? (
                <div className="sm:col-span-3">
                  <EmptyState title="No Subjects Created" description="You have not created any subjects yet." />
                </div>
              ) : (
                subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <BookOpen size={20} />
                        </div>
                        <button
                          onClick={() => triggerDeleteSubject(sub)}
                          className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <h4 className="font-semibold text-slate-800 text-sm pt-2">{sub.name}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        {sub.description || 'No description provided.'}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-slate-50 pt-3 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>Max Marks: {sub.total_marks}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ASSIGNMENTS TAB */}
        {activeTab === 'assignments' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Create assignment form */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-800 flex items-center gap-2">
                <Link size={18} className="text-indigo-600" />
                <span>Link Classroom</span>
              </h3>

              {assignSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-medium rounded-xl flex gap-2">
                  <CheckCircle2 size={16} className="flex-shrink-0" />
                  <span>{assignSuccess}</span>
                </div>
              )}

              {assignError && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-700 text-xs font-medium rounded-xl flex gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{assignError}</span>
                </div>
              )}

              <form onSubmit={handleAssignClass} className="space-y-4">
                
                {/* Select Teacher */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Teacher</label>
                  <select
                    value={teacherId}
                    onChange={(e) => setTeacherId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 focus:bg-white rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                    required
                  >
                    <option value="">-- Choose Teacher --</option>
                    {teacherOptions.map((t) => (
                      <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
                    ))}
                  </select>
                </div>

                {/* Select Student */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Student</label>
                  <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 focus:bg-white rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                    required
                  >
                    <option value="">-- Choose Student --</option>
                    {studentOptions.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                    ))}
                  </select>
                </div>

                {/* Select Subject */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Subject</label>
                  <select
                    value={assignSubjectId}
                    onChange={(e) => setAssignSubjectId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 bg-slate-50 focus:bg-white rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                    required
                  >
                    <option value="">-- Choose Subject --</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={assigning || !teacherId || !studentId || !assignSubjectId}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all hover:shadow active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assigning ? 'Creating link...' : 'Confirm Assignment'}
                </button>
              </form>
            </div>

            {/* Assignments list table */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-800">
                Linked Classroom Assignments ({assignments.length})
              </h3>
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                {assignments.length === 0 ? (
                  <EmptyState title="No Assignments" description="No linked teacher-student associations exist yet." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          <th className="py-4 px-6">Teacher</th>
                          <th className="py-4 px-6">Student</th>
                          <th className="py-4 px-6">Subject Course</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-medium text-slate-700">
                        {assignments.map((ass) => (
                          <tr key={ass.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-6 font-semibold text-slate-800">{ass.teacher_name}</td>
                            <td className="py-4 px-6 text-slate-600">{ass.student_name}</td>
                            <td className="py-4 px-6">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-100 text-cyan-800">
                                {ass.subject_name}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Confirmation Dialog Modal */}
      <Modal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        variant={confirmModal.variant}
      />

    </div>
  )
}