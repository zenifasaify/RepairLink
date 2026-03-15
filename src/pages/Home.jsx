import { useNavigate } from 'react-router-dom'

// Each feature card on the homepage
function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 leading-relaxed">{description}</p>
    </div>
  )
}

// Each step in the "How it works" section
function StepCard({ number, title, description }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold mb-4 shadow-lg">
        {number}
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
    </div>
  )
}

function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* ── NAVBAR ── */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔧</span>
            <span className="text-2xl font-bold text-blue-600">RepairLink</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2 text-blue-600 border border-blue-600 rounded-full font-medium hover:bg-blue-50 transition-colors duration-200"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="px-5 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors duration-200"
            >
              Sign Up
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="px-5 py-2 bg-gray-800 text-white rounded-full font-medium hover:bg-gray-900 transition-colors duration-200"
            >
              Admin
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO SECTION ── */}
      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 text-white overflow-hidden">
        {/* Decorative circles for depth */}
        <div className="absolute top-[-80px] right-[-80px] w-96 h-96 bg-blue-400 opacity-20 rounded-full"></div>
        <div className="absolute bottom-[-60px] left-[-60px] w-72 h-72 bg-blue-800 opacity-20 rounded-full"></div>

        <div className="max-w-7xl mx-auto px-6 py-24 flex flex-col lg:flex-row items-center gap-12 relative z-10">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Car Repairs,<br />
              <span className="text-yellow-300">Made Simple.</span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed max-w-lg">
              Connect with trusted, verified mechanics near you. Post your job, get competitive bids, and only pay when the work is done.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={() => navigate('/signup')}
                className="px-8 py-4 bg-yellow-400 text-gray-900 rounded-full font-bold text-lg hover:bg-yellow-300 transition-colors duration-200 shadow-lg"
              >
                Get Started Free
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-8 py-4 bg-white bg-opacity-20 text-white border border-white border-opacity-40 rounded-full font-bold text-lg hover:bg-opacity-30 transition-colors duration-200"
              >
                I Have an Account
              </button>
            </div>
          </div>

          {/* Hero image */}
          <div className="flex-1 flex justify-center">
            <img
              src="https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?w=600&q=80"
              alt="Mechanic working on a car"
              className="rounded-3xl shadow-2xl w-full max-w-md object-cover h-80"
            />
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { value: '2,400+', label: 'Verified Mechanics' },
            { value: '18,000+', label: 'Jobs Completed' },
            { value: '4.8 ⭐', label: 'Average Rating' },
            { value: '< 1hr', label: 'Avg. First Bid' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-extrabold text-blue-600">{stat.value}</p>
              <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">How RepairLink Works</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Three simple steps to get your car fixed by a trusted professional.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <StepCard
              number="1"
              title="Post Your Job"
              description="Describe your car problem, set your location, and choose a bidding deadline. Takes less than 2 minutes."
            />
            <StepCard
              number="2"
              title="Compare Bids"
              description="Verified mechanics bid on your job. Our smart algorithm highlights the best match based on price and rating."
            />
            <StepCard
              number="3"
              title="Pay When Done"
              description="Your payment is held securely until the mechanic completes the work and you confirm. Zero risk."
            />
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Why Choose RepairLink?</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              We built every feature with trust and transparency in mind.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard icon="✅" title="Verified Mechanics" description="Every mechanic on our platform submits their license and ID for review before getting a verified badge." />
            <FeatureCard icon="💰" title="Secure Escrow" description="Your payment is held until work is confirmed complete by both parties. No disputes, no surprises." />
            <FeatureCard icon="⚡" title="Real-Time Bidding" description="Watch bids come in live as mechanics compete for your job. No waiting around." />
            <FeatureCard icon="⭐" title="Smart Recommendations" description="Our algorithm scores each bid by price and mechanic rating to surface the best value for you." />
            <FeatureCard icon="📍" title="Location Based" description="Only mechanics near you see your job posting. Fast response, local expertise." />
            <FeatureCard icon="🛡️" title="Fully Transparent" description="See mechanic profiles, ratings, and reviews before you commit to anything." />
          </div>
        </div>
      </section>

      {/* ── PHOTO GALLERY ── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Real Mechanics. Real Repairs.</h2>
            <p className="text-gray-500 text-lg">Professionals ready to help you get back on the road.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=400&q=80',
              'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=400&q=80',
              'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80',
              'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&q=80',
            ].map((src, i) => (
              <div key={i} className="overflow-hidden rounded-2xl shadow-md hover:scale-105 transition-transform duration-300">
                <img src={src} alt="mechanic" className="w-full h-48 object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="bg-blue-600 text-white py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-blue-100 text-lg mb-8">
            Join thousands of customers and mechanics already using RepairLink.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/signup')}
              className="px-8 py-4 bg-yellow-400 text-gray-900 rounded-full font-bold text-lg hover:bg-yellow-300 transition-colors duration-200"
            >
              I Need a Mechanic
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="px-8 py-4 bg-white text-blue-600 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors duration-200"
            >
              I Am a Mechanic
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-900 text-gray-400">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🔧</span>
              <span className="text-xl font-bold text-white">RepairLink</span>
            </div>
            <p className="text-sm leading-relaxed">
              Connecting car owners with trusted mechanics. Fast, transparent, and secure.
            </p>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer transition-colors">About Us</li>
              <li className="hover:text-white cursor-pointer transition-colors">How it Works</li>
              <li className="hover:text-white cursor-pointer transition-colors">Careers</li>
              <li className="hover:text-white cursor-pointer transition-colors">Press</li>
            </ul>
          </div>

          {/* For Users */}
          <div>
            <h4 className="text-white font-semibold mb-4">For Users</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer transition-colors" onClick={() => navigate('/signup')}>Post a Job</li>
              <li className="hover:text-white cursor-pointer transition-colors" onClick={() => navigate('/signup')}>Become a Mechanic</li>
              <li className="hover:text-white cursor-pointer transition-colors">Safety</li>
              <li className="hover:text-white cursor-pointer transition-colors">Pricing</li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer transition-colors">Help Center</li>
              <li className="hover:text-white cursor-pointer transition-colors">Contact Us</li>
              <li className="hover:text-white cursor-pointer transition-colors">Privacy Policy</li>
              <li className="hover:text-white cursor-pointer transition-colors">Terms of Service</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 px-6 py-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
            <p>© 2026 RepairLink. All rights reserved.</p>
            <div className="flex gap-6">
              <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
              <span className="hover:text-white cursor-pointer transition-colors">Cookies</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default Home