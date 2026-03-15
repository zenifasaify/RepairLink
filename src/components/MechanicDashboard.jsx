import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, auth } from '../firebase' // auth is needed for signOut
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore'
import { signOut } from 'firebase/auth' // this is the logout function from Firebase

function MechanicDashboard({ user }) {
  const [activeJobs, setActiveJobs] = useState([])
  const [docFile, setDocFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadDone, setUploadDone] = useState(false)
  const navigate = useNavigate()

  // This function signs the user out of Firebase and redirects to homepage
  // It's async because signOut talks to Firebase servers and we wait for it to finish
  const handleLogout = async () => {
    await signOut(auth)
    navigate('/')
  }

  useEffect(() => {
    const q = query(
      collection(db, 'jobs'),
      where('selectedMechanicId', '==', auth.currentUser.uid)
    )
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setActiveJobs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsubscribe()
  }, [])

  const handleMarkDone = async (jobId) => {
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        mechanicConfirmed: true,
        status: 'confirming'
      })
    } catch (err) {
      console.error(err)
    }
  }

  const handleVerificationUpload = async () => {
    if (!docFile) return
    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onloadend = async () => {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          verificationStatus: 'pending',
          verificationFileName: docFile.name
        })
        setUploadDone(true)
        setUploading(false)
      }
      reader.readAsDataURL(docFile)
    } catch (err) {
      console.error(err)
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar — contains the logout button on the right side */}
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
            {/* Show verified badge only if the mechanic is verified */}
            {user.isVerified && (
              <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                ✅ Verified
              </span>
            )}
            <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1 rounded-full">
              Mechanic
            </span>
            {/* Logout button — gray by default, turns red on hover to signal destructive action */}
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

        {/* Welcome header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your bids and active jobs</p>
          </div>
          <button
            onClick={() => navigate('/jobs')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-md"
          >
            Browse Open Jobs
          </button>
        </div>

        {/* Verification card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Verification Status</h2>

          {user.isVerified && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4">
              <span className="text-3xl">✅</span>
              <div>
                <p className="font-semibold text-green-800">You are a Verified Mechanic</p>
                <p className="text-green-600 text-sm">Your verified badge is visible to all customers</p>
              </div>
            </div>
          )}

          {!user.isVerified && user.verificationStatus === 'pending' && (
            <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <span className="text-3xl">⏳</span>
              <div>
                <p className="font-semibold text-yellow-800">Verification Pending</p>
                <p className="text-yellow-600 text-sm">We're reviewing your documents — usually takes a few hours</p>
              </div>
            </div>
          )}

          {!user.isVerified && user.verificationStatus === 'rejected' && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
              <span className="text-3xl">❌</span>
              <div>
                <p className="font-semibold text-red-800">Verification Rejected</p>
                <p className="text-red-600 text-sm">Please re-upload clearer documents</p>
              </div>
            </div>
          )}

          {!user.isVerified && user.verificationStatus !== 'pending' && (
            <div>
              {user.verificationStatus !== 'rejected' && (
                <p className="text-gray-500 text-sm mb-4">
                  Upload your mechanic license or government ID to get a verified badge on your profile.
                </p>
              )}
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center">
                <p className="text-gray-400 mb-3">📄 Drag and drop or click to upload</p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setDocFile(e.target.files[0])}
                  className="hidden"
                  id="doc-upload"
                />
                <label
                  htmlFor="doc-upload"
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium cursor-pointer hover:bg-gray-200 transition-colors"
                >
                  Choose File
                </label>
                {docFile && (
                  <p className="text-sm text-gray-500 mt-2">Selected: {docFile.name}</p>
                )}
              </div>
              {uploadDone ? (
                <p className="text-green-600 font-medium mt-3">✅ Document submitted for review!</p>
              ) : (
                <button
                  onClick={handleVerificationUpload}
                  disabled={!docFile || uploading}
                  className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {uploading ? 'Submitting...' : 'Submit for Verification'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Active jobs section */}
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Active Jobs</h2>
        {activeJobs.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-gray-500 text-lg">No active jobs yet.</p>
            <button
              onClick={() => navigate('/jobs')}
              className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Open Jobs
            </button>
          </div>
        )}

        <div className="space-y-4">
          {activeJobs.map(job => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{job.carModel}</h3>
                  <p className="text-gray-500 text-sm mt-1">{job.problem}</p>
                </div>
                <span className="bg-yellow-100 text-yellow-700 text-xs font-semibold px-3 py-1 rounded-full">
                  {job.status}
                </span>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                <span>📍 {job.location}</span>
                <span>💰 ${job.agreedPrice} agreed</span>
              </div>

              {job.status === 'in_progress' && (
                <div>
                  <p className="text-orange-600 text-sm font-medium mb-3">
                    🔧 Job in progress — mark as done when finished
                  </p>
                  <button
                    onClick={() => handleMarkDone(job.id)}
                    className="px-5 py-2 bg-gray-800 text-white rounded-xl font-semibold text-sm hover:bg-gray-900 transition-colors"
                  >
                    Mark as Done
                  </button>
                </div>
              )}

              {job.status === 'confirming' && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-800">
                  ⏳ Waiting for customer to confirm the work...
                </div>
              )}

              {job.status === 'completed' && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-800">
                  ✅ Job completed — 💸 ${job.agreedPrice} has been released to you!
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MechanicDashboard