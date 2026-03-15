import { useEffect, useState } from 'react'
import { auth, db } from '../firebase'
import { doc, onSnapshot } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'
import CustomerDashboard from '../components/CustomerDashboard'
import MechanicDashboard from '../components/MechanicDashboard'

function Dashboard() {
  const [userData, setUserData] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
  const user = auth.currentUser
  if (!user) {
    navigate('/login')
    return
  }
  const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
    if (docSnap.exists()) {
      setUserData(docSnap.data())
    }
  })
  return () => unsubscribe()
}, [])

  if (!userData) return <p style={{ padding: '2rem' }}>Loading...</p>

  return (
    <div>
      {userData.role === 'customer' ? (
        <CustomerDashboard user={userData} />
      ) : (
        <MechanicDashboard user={userData} />
      )}
    </div>
  )
}

export default Dashboard