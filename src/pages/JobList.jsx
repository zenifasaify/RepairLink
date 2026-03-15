import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

function JobList() {
  const [jobs, setJobs] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    // onSnapshot means this updates in real time — any new job
    // posted by a customer will appear here instantly without refreshing
    const q = query(collection(db, 'jobs'), where('status', '==', 'open'))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setJobs(jobList)
    })
    return () => unsubscribe()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <span className="text-xl">🔧</span>
            <span className="text-xl font-bold text-blue-600">RepairLink</span>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-500 hover:text-gray-800 text-sm font-medium transition-colors"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Open Jobs</h1>
          <p className="text-gray-500 mt-2">
            Browse available repair jobs near you and place your bid. Jobs update in real time.
          </p>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-2 mb-6">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-sm text-gray-500">{jobs.length} open job{jobs.length !== 1 ? 's' : ''} available right now</span>
        </div>

        {/* Empty state */}
        {jobs.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-gray-500 text-lg">No open jobs right now.</p>
            <p className="text-gray-400 text-sm mt-2">Check back soon — new jobs are posted every day.</p>
          </div>
        )}

        {/* Job cards */}
        <div className="space-y-4">
          {jobs.map(job => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{job.carModel}</h3>
                  <p className="text-gray-500 text-sm mt-1 max-w-lg">{job.problem}</p>
                </div>
                <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap ml-4">
                  🟢 Open
                </span>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-400 mb-4">
                <span>📍 {job.location}</span>
                <span>⏰ Bids close: {job.bidDeadline}</span>
              </div>

              <button
                onClick={() => navigate(`/job/${job.id}`)}
                className="px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors duration-200"
              >
                View & Place Bid →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default JobList