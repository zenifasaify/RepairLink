import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { db, auth } from '../firebase'
import { doc, onSnapshot, getDoc } from 'firebase/firestore'

function PaymentStatus() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser
      if (!user) {
        navigate('/login')
        return
      }
      const userSnap = await getDoc(doc(db, 'users', user.uid))
      setCurrentUser({ uid: user.uid, ...userSnap.data() })
    }
    fetchUser()

    // onSnapshot listens in real time — so when the job status changes
    // (e.g. mechanic marks done, customer confirms), this page updates
    // instantly without needing a refresh. This is what makes the
    // payment timeline feel live and dynamic during the demo.
    const unsubscribe = onSnapshot(doc(db, 'jobs', id), (docSnap) => {
      if (docSnap.exists()) {
        setJob({ id: docSnap.id, ...docSnap.data() })
      }
    })
    return () => unsubscribe()
  }, [id])

  if (!job || !currentUser) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-5xl mb-4">⚙️</p>
        <p className="text-gray-500">Loading payment details...</p>
      </div>
    </div>
  )

  // Each step in the payment timeline has three possible states:
  // 'complete' = green and checked, 'active' = blue and pulsing,
  // 'pending' = gray and waiting. This mirrors how real payment
  // apps like Stripe or PayPal show transaction progress.
  const getTimelineSteps = () => {
    const steps = [
      {
        label: 'Mechanic Selected',
        description: `You selected ${job.selectedMechanicName}`,
        state: 'complete'
      },
      {
        label: 'Payment Held in Escrow',
        description: `$${job.agreedPrice} is securely held`,
        state: job.paymentStatus === 'held' || job.paymentStatus === 'released' ? 'complete' : 'pending'
      },
      {
        label: 'Work in Progress',
        description: 'Mechanic is working on your car',
        state: job.status === 'confirming' || job.status === 'completed' ? 'complete' : job.status === 'in_progress' ? 'active' : 'pending'
      },
      {
        label: 'Confirmation',
        description: 'Both parties confirm completion',
        state: job.status === 'completed' ? 'complete' : job.status === 'confirming' ? 'active' : 'pending'
      },
      {
        label: 'Payment Released',
        description: `$${job.agreedPrice} sent to ${job.selectedMechanicName}`,
        state: job.paymentStatus === 'released' ? 'complete' : 'pending'
      }
    ]
    return steps
  }

  const isReleased = job.paymentStatus === 'released'
  const isConfirming = job.status === 'confirming'
  const isCustomer = currentUser.uid === job.customerId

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

        {/* Payment status hero card — changes color based on status */}
        <div className={`rounded-3xl p-8 text-center mb-8 ${
          isReleased
            ? 'bg-green-600 text-white'
            : isConfirming
            ? 'bg-orange-500 text-white'
            : 'bg-blue-600 text-white'
        }`}>
          <p className="text-6xl mb-4">
            {isReleased ? '💸' : isConfirming ? '🔔' : '🔒'}
          </p>
          <h1 className="text-3xl font-bold mb-2">
            {isReleased
              ? 'Payment Released!'
              : isConfirming
              ? 'Awaiting Confirmation'
              : 'Payment Held Securely'}
          </h1>
          <p className="text-5xl font-extrabold my-4">${job.agreedPrice}</p>
          <p className="opacity-80 text-sm">
            {isReleased
              ? `Successfully sent to ${job.selectedMechanicName}`
              : isConfirming
              ? 'Work is done — confirm to release payment'
              : `Held in escrow until work is confirmed`}
          </p>
        </div>

        {/* Transaction details card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Transaction Details</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-gray-500">Job</span>
              <span className="font-medium text-gray-800">{job.carModel}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-gray-500">Mechanic</span>
              <span className="font-medium text-gray-800">{job.selectedMechanicName}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-gray-500">Agreed Price</span>
              <span className="font-bold text-gray-800">${job.agreedPrice}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-gray-500">Payment Status</span>
              <span className={`font-semibold ${
                isReleased ? 'text-green-600' : 'text-blue-600'
              }`}>
                {isReleased ? '✅ Released' : '🔒 Held in Escrow'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-500">Job Status</span>
              <span className="font-medium text-gray-800 capitalize">{job.status.replace('_', ' ')}</span>
            </div>
          </div>
        </div>

        {/* Payment timeline — shows the journey of the money visually */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">Payment Timeline</h2>
          <div className="space-y-0">
            {getTimelineSteps().map((step, index) => (
              <div key={index} className="flex items-start gap-4">

                {/* The dot and connecting line */}
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    step.state === 'complete'
                      ? 'bg-green-500 text-white'
                      : step.state === 'active'
                      ? 'bg-blue-500 text-white animate-pulse'
                      : 'bg-gray-200 text-gray-400'
                  }`}>
                    {step.state === 'complete' ? '✓' : index + 1}
                  </div>
                  {/* Connecting line between dots — hidden on last item */}
                  {index < getTimelineSteps().length - 1 && (
                    <div className={`w-0.5 h-8 mt-1 ${
                      step.state === 'complete' ? 'bg-green-300' : 'bg-gray-200'
                    }`}></div>
                  )}
                </div>

                {/* Step label and description */}
                <div className="pb-6">
                  <p className={`font-medium text-sm ${
                    step.state === 'pending' ? 'text-gray-400' : 'text-gray-800'
                  }`}>
                    {step.label}
                  </p>
                  <p className={`text-xs mt-0.5 ${
                    step.state === 'pending' ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Escrow explainer — helps judges understand the concept quickly */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 text-sm text-blue-700">
          <h3 className="font-semibold text-blue-800 mb-2">🔒 How RepairLink Escrow Works</h3>
          <p className="leading-relaxed">
            When you select a mechanic, your payment is immediately withheld from your account and held securely in escrow. The mechanic never receives the money until the job is complete and <strong>both parties confirm</strong>. This protects both the customer and the mechanic from fraud.
          </p>
        </div>

      </div>
    </div>
  )
}

export default PaymentStatus