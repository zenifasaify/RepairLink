import { useState } from 'react'
import { auth, db } from '../firebase'
import { collection, addDoc } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

function PostJob() {
  const [carModel, setCarModel] = useState('')
  const [problem, setProblem] = useState('')
  const [location, setLocation] = useState('')
  const [bidDeadline, setBidDeadline] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addDoc(collection(db, 'jobs'), {
        carModel,
        problem,
        location,
        bidDeadline,
        customerId: auth.currentUser.uid,
        status: 'open',
        createdAt: new Date()
      })
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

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

      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Post a Repair Job</h1>
          <p className="text-gray-500 mt-2">
            Describe your car problem and verified mechanics near you will start bidding within minutes.
          </p>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Car model */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                🚗 Car Model
              </label>
              <input
                type="text"
                placeholder="e.g. Toyota Camry 2019"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* Problem description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                🔍 Problem Description
              </label>
              <textarea
                placeholder="Describe what's wrong with your car in as much detail as possible. The more detail you give, the better bids you'll receive..."
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                rows={5}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 placeholder-gray-400 resize-none"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                📍 Location
              </label>
              <input
                type="text"
                placeholder="e.g. Youngstown, OH"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* Bid deadline */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ⏰ Bid Deadline
              </label>
              <input
                type="datetime-local"
                value={bidDeadline}
                onChange={(e) => setBidDeadline(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              />
              <p className="text-gray-400 text-xs mt-1">
                Mechanics can bid until this time. We recommend at least a few hours.
              </p>
            </div>

            {/* Info box — sets expectations for the customer */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
              💡 Your payment won't be charged until you select a mechanic. Funds are held securely in escrow and only released when you confirm the work is complete.
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 shadow-md"
            >
              {loading ? 'Posting your job...' : '🚀 Post Job'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default PostJob