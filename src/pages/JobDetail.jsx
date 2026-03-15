import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { db, auth } from '../firebase'
import { doc, getDoc, collection, addDoc, onSnapshot, updateDoc } from 'firebase/firestore'

function JobDetail() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [bids, setBids] = useState([])
  const [price, setPrice] = useState('')
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser
      if (!user) return

      const userSnap = await getDoc(doc(db, 'users', user.uid))
      setCurrentUser({ uid: user.uid, ...userSnap.data() })

      const jobSnap = await getDoc(doc(db, 'jobs', id))
      if (jobSnap.exists()) {
        setJob({ id: jobSnap.id, ...jobSnap.data() })
      }
    }
    fetchData()

    const unsubscribe = onSnapshot(
      collection(db, 'jobs', id, 'bids'),
      (snapshot) => {
        const bidList = snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        }))
        setBids(bidList)
      }
    )
    return () => unsubscribe()
  }, [id])

  const getBestBid = () => {
    if (bids.length === 0) return null
    return bids.reduce((best, bid) => {
      const score = (bid.rating / 5) * 0.4 + (1 / bid.price) * 0.6
      const bestScore = (best.rating / 5) * 0.4 + (1 / best.price) * 0.6
      return score > bestScore ? bid : best
    })
  }

  const handleBid = async (e) => {
    e.preventDefault()
    try {
      await addDoc(collection(db, 'jobs', id, 'bids'), {
        mechanicId: auth.currentUser.uid,
        mechanicName: currentUser.name,
        isVerified: currentUser.isVerified || false,
        // parseFloat converts the text to a proper number when saving
        // but we keep the input as type="text" so the display never changes
        price: parseFloat(price),
        note,
        rating: 4.5,
        submittedAt: new Date()
      })
      setSubmitted(true)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSelectMechanic = async (bid) => {
    try {
      await updateDoc(doc(db, 'jobs', id), {
        status: 'in_progress',
        selectedMechanicId: bid.mechanicId,
        selectedMechanicName: bid.mechanicName,
        agreedPrice: bid.price,
        paymentStatus: 'held'
      })
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
    }
  }

  const bestBid = getBestBid()

  if (!job || !currentUser) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-5xl mb-4">⚙️</p>
        <p className="text-gray-500">Loading job details...</p>
      </div>
    </div>
  )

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
            onClick={() => navigate(isCustomer ? '/dashboard' : '/jobs')}
            className="text-gray-500 hover:text-gray-800 text-sm font-medium transition-colors"
          >
            ← Back
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-6">

            {/* Job detail card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-2xl font-bold text-gray-800">{job.carModel}</h1>
                <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                  🟢 Open
                </span>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">{job.problem}</p>
              <div className="flex items-center gap-6 text-sm text-gray-400 pt-4 border-t border-gray-100">
                <span>📍 {job.location}</span>
                <span>⏰ Bids close: {job.bidDeadline}</span>
              </div>
            </div>

            {/* MECHANIC VIEW — bid form */}
            {!isCustomer && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-1">Place Your Bid</h2>
                <p className="text-gray-500 text-sm mb-6">
                  Give your best price and optionally add a note to stand out.
                </p>

                {submitted ? (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                    <p className="text-4xl mb-3">🎉</p>
                    <p className="text-green-800 font-semibold text-lg">Bid submitted successfully!</p>
                    <p className="text-green-600 text-sm mt-1">
                      The customer will review all bids when the deadline passes.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleBid} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Your Price ($)
                      </label>
                      {/* FIX for issue 2 — changed type="number" to type="text"
                          so the browser never reformats the value while typing */}
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="e.g. 150"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 placeholder-gray-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Note <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <textarea
                        placeholder="Tell the customer why they should pick you..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 placeholder-gray-400 resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors duration-200 shadow-md"
                    >
                      Submit Bid
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* CUSTOMER VIEW — bids list */}
            {isCustomer && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-800">Bids Received</h2>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-sm text-gray-500">{bids.length} bid{bids.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>

                {bids.length === 0 && (
                  <div className="text-center py-10">
                    <p className="text-4xl mb-3">⏳</p>
                    <p className="text-gray-500">No bids yet — mechanics will start bidding soon.</p>
                  </div>
                )}

                <div className="space-y-4">
                  {bids
                    .slice()
                    .sort((a, b) => {
                      const score = (bid) => (bid.rating / 5) * 0.4 + (1 / bid.price) * 0.6
                      return score(b) - score(a)
                    })
                    .map(bid => (
                      <div
                        key={bid.id}
                        className={`rounded-2xl p-5 border-2 transition-all duration-200 ${
                          bestBid && bid.id === bestBid.id
                            ? 'border-green-400 bg-green-50'
                            : 'border-gray-100 bg-white hover:border-gray-200'
                        }`}
                      >
                        {bestBid && bid.id === bestBid.id && (
                          <div className="flex items-center gap-2 mb-3">
                            <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                              ⭐ Best Match
                            </span>
                            <span className="text-green-600 text-xs">
                              Best value based on price and rating
                            </span>
                          </div>
                        )}

                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-gray-800">{bid.mechanicName}</p>
                              {bid.isVerified && (
                                <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                                  ✅ Verified
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 mb-2">
                              {[1,2,3,4,5].map(star => (
                                <span
                                  key={star}
                                  className={`text-sm ${star <= Math.round(bid.rating) ? 'text-yellow-400' : 'text-gray-200'}`}
                                >
                                  ★
                                </span>
                              ))}
                              <span className="text-gray-400 text-xs ml-1">{bid.rating}</span>
                            </div>
                            {bid.note && (
                              <p className="text-gray-500 text-sm italic">"{bid.note}"</p>
                            )}
                          </div>
                          <div className="text-right ml-4">
                            <p className="text-2xl font-bold text-gray-800">${bid.price}</p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSelectMechanic(bid)}
                          className={`mt-4 w-full py-2 rounded-xl font-semibold text-sm transition-colors duration-200 ${
                            bestBid && bid.id === bestBid.id
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-gray-800 text-white hover:bg-gray-900'
                          }`}
                        >
                          Select This Mechanic
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN — sidebar */}
          <div className="space-y-4">

            {/* FIX for issue 1 — escrow box now only renders for customers
                mechanics see a "tips" box instead which is more relevant to them */}
            {isCustomer ? (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
                <h3 className="font-semibold text-blue-800 mb-2">🔒 Secure Escrow</h3>
                <p className="text-blue-700 text-sm leading-relaxed">
                  Your payment is only charged when you select a mechanic. Funds are held securely and only released when both parties confirm the job is done.
                </p>
              </div>
            ) : (
              <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5">
                <h3 className="font-semibold text-orange-800 mb-2">💡 Tips for winning bids</h3>
                <div className="space-y-2 text-orange-700 text-sm">
                  <p>✔ Be competitive with your price</p>
                  <p>✔ Add a note explaining your experience</p>
                  <p>✔ A verified badge increases trust</p>
                  <p>✔ Higher ratings get prioritized by the algorithm</p>
                </div>
              </div>
            )}

            {/* How bidding works — visible to both roles */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-3">How bidding works</h3>
              <div className="space-y-3 text-sm text-gray-500">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
                  <p>Mechanics place their best price bid before the deadline</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
                  <p>Our algorithm highlights the best value based on price and rating</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
                  <p>The customer picks a mechanic and payment is held in escrow</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default JobDetail