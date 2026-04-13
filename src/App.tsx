import { useNavigate } from 'react-router-dom'

export default function App() {
  const navigate = useNavigate()

  return (
    <main
      role="main"
      className="min-h-screen flex items-center justify-center relative overflow-hidden bg-linear-to-b from-[#0e0320] via-[#1a0530] to-[#0f0720] text-white"
    >
    
      <div
        className="absolute -top-20 -left-20 w-85 h-85 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(108,61,232,0.18) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-30 -right-15 w-70 h-70 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(76,47,199,0.15) 0%, transparent 70%)" }}
      />

      <div className="w-full max-w-3xl mx-4 p-12 rounded-xl text-center z-10">
        <h1
          className="text-4xl font-extrabold tracking-tight mb-2"
          style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
        >
          Welcome to CRM System
        </h1>
        <p className="text-[#dcd6e6] mb-8">Streamline your customer workflows and stay organized.</p>

        <button
          onClick={() => navigate('/signin')}
          aria-label="Continue"
          className="inline-block px-10 py-3 rounded-lg text-base font-semibold text-white bg-linear-to-r from-[#4c2fc7] via-[#5e35d8] to-[#6c3de8] shadow-lg transition-transform active:translate-y-px hover:scale-[1.01]"
        >
          Continue
        </button>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-56 pointer-events-none z-0">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
          <path
            fill="#2c0b53"
            d="M0,224L48,197.3C96,171,192,117,288,106.7C384,96,480,128,576,128C672,128,768,96,864,85.3C960,75,1056,85,1152,101.3C1248,117,1344,139,1392,149.3L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          ></path>
          <path
            fill="#3b0f6b"
            opacity="0.7"
            d="M0,256L48,234.7C96,213,192,171,288,181.3C384,192,480,256,576,266.7C672,277,768,235,864,218.7C960,203,1056,213,1152,213.3C1248,213,1344,203,1392,197.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          ></path>
        </svg>
      </div>
    </main>
  );
}