import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

function Admin() {
  const [pendingMechanics, setPendingMechanics] = useState([])
  const [approvedCount, setApprovedCount] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    // Listen for all mechanics with pending verification in real time
    const q = query(
      collection(db, 'users'),
      where('verificationStatus', '==', 'pending')
    )
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPendingMechanics(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsubscribe()
  }, [])

  const handleApprove = async (userId) => {
    await updateDoc(doc(db, 'users', userId), {
      isVerified: true,
      verificationStatus: 'approved'
    })
    setApprovedCount(c => c + 1)
  }

  const handleReject = async (userId) => {
    await updateDoc(doc(db, 'users', userId), {
      isVerified: false,
      verificationStatus: 'rejected'
    })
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
          <span className="bg-gray-800 text-white text-xs font-semibold px-3 py-1 rounded-full">
            🛠 Admin Panel
          </span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Admin Panel</h1>
          <p className="text-gray-500 mt-2">
            Review and approve mechanic verification requests.
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Pending Review', value: pendingMechanics.length, color: 'text-orange-500' },
            { label: 'Approved Today', value: approvedCount, color: 'text-green-500' },
            { label: 'Total Reviewed', value: pendingMechanics.length + approvedCount, color: 'text-blue-500' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center">
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Pending verifications */}
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Pending Verifications
        </h2>

        {/* Empty state — shows when no one is waiting for review */}
        {pendingMechanics.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <p className="text-5xl mb-4">✅</p>
            <p className="text-gray-500 text-lg">All caught up!</p>
            <p className="text-gray-400 text-sm mt-2">
              No pending verifications right now.
            </p>
          </div>
        )}

        <div className="space-y-4">
          {pendingMechanics.map(mechanic => (
            <div
              key={mechanic.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">

                  {/* Avatar placeholder */}
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                    {mechanic.name?.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800">{mechanic.name}</p>
                      <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        ⏳ Pending
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm">{mechanic.email}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      📄 Document: {mechanic.verificationFileName || 'No file name'}
                    </p>
                  </div>
                </div>

                {/* Approve and reject buttons */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleReject(mechanic.id)}
                    className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors duration-200"
                  >
                    ❌ Reject
                  </button>
                  <button
                    onClick={() => handleApprove(mechanic.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors duration-200"
                  >
                    ✅ Approve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Admin