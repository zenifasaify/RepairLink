import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, auth } from '../firebase'
import { signOut } from 'firebase/auth'
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore'

function CustomerDashboard({ user }) {
  const [jobs, setJobs] = useState([])
  const navigate = useNavigate()

  // Signs the user out of Firebase and redirects to homepage
  const handleLogout = async () => {
    await signOut(auth)
    navigate('/')
  }

  useEffect(() => {
    const q = query(
      collection(db, 'jobs'),
      where('customerId', '==', auth.currentUser.uid)
    )
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setJobs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsubscribe()
  }, [])

  const handleCustomerConfirm = async (jobId) => {
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        customerConfirmed: true,
        status: 'completed',
        paymentStatus: 'released'
      })
    } catch (err) {
      console.error(err)
    }
  }

  // Helper to show a colored badge depending on job status
  const statusBadge = (status) => {
    const styles = {
      open: 'bg-blue-100 text-blue-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      confirming: 'bg-orange-100 text-orange-700',
      completed: 'bg-green-100 text-green-700',
    }
    const labels = {
      open: '🟢 Open',
      in_progress: '🔧 In Progress',
      confirming: '⏳ Confirming',
      completed: '✅ Completed',
    }
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {labels[status] || status}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Top navigation bar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <span className="text-xl">🔧</span>
            <span className="text-xl font-bold text-blue-600">RepairLink</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-600 text-sm">👋 {user.name}</span>
            <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
              Customer
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-red-500 border border-gray-200 rounded-xl hover:border-red-200 transition-colors duration-200"
            >
              Log out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Welcome header with post job button */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your repair jobs and track progress</p>
          </div>
          <button
            onClick={() => navigate('/post-job')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-md"
          >
            + Post a New Job
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Jobs', value: jobs.length },
            { label: 'In Progress', value: jobs.filter(j => j.status === 'in_progress' || j.status === 'confirming').length },
            { label: 'Completed', value: jobs.filter(j => j.status === 'completed').length },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center">
              <p className="text-3xl font-bold text-blue-600">{stat.value}</p>
              <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Jobs list */}
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Jobs</h2>
        {jobs.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <p className="text-5xl mb-4">🚗</p>
            <p className="text-gray-500 text-lg">No jobs posted yet.</p>
            <button
              onClick={() => navigate('/post-job')}
              className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Post Your First Job
            </button>
          </div>
        )}

        <div className="space-y-4">
          {jobs.map(job => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{job.carModel}</h3>
                  <p className="text-gray-500 text-sm mt-1">{job.problem}</p>
                </div>
                {statusBadge(job.status)}
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                <span>📍 {job.location}</span>
                <span>⏰ {job.bidDeadline}</span>
              </div>

              {/* Open — customer can view bids */}
              {job.status === 'open' && (
                <button
                  onClick={() => navigate(`/job/${job.id}`)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  View Bids
                </button>
              )}

              {/* In progress — clickable card that links to payment status page */}
              {job.status === 'in_progress' && (
                <div
                  className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-800 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/payment/${job.id}`)}
                >
                  🔧 <strong>{job.selectedMechanicName}</strong> is working on it —
                  💰 <strong>${job.agreedPrice}</strong> held in escrow
                  <span className="text-yellow-600 ml-2">→ View Payment</span>
                </div>
              )}

              {/* Confirming — customer needs to confirm work is done */}
              {job.status === 'confirming' && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <p className="text-orange-800 font-medium mb-3">
                    🔔 <strong>{job.selectedMechanicName}</strong> has marked the job as done!
                  </p>
                  <p className="text-orange-700 text-sm mb-3">
                    💰 ${job.agreedPrice} is ready to be released from escrow
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleCustomerConfirm(job.id)}
                      className="px-5 py-2 bg-green-600 text-white rounded-lg font-semibold text-sm hover:bg-green-700 transition-colors"
                    >
                      ✅ Confirm & Release Payment
                    </button>
                    <button
                      onClick={() => navigate(`/payment/${job.id}`)}
                      className="px-5 py-2 border border-orange-300 text-orange-700 rounded-lg font-semibold text-sm hover:bg-orange-100 transition-colors"
                    >
                      View Payment Details
                    </button>
                  </div>
                </div>
              )}

              {/* Completed — clickable card linking to the released payment screen */}
              {job.status === 'completed' && (
                <div
                  className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-800 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/payment/${job.id}`)}
                >
                  ✅ Completed — 💸 <strong>${job.agreedPrice}</strong> released to <strong>{job.selectedMechanicName}</strong>
                  <span className="text-green-600 ml-2">→ View Payment</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CustomerDashboard