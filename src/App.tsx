import React, { useState } from 'react'

export default function App() {
  const [tabs, setTabs] = useState({
    routineOn: false,
    queueOpen: false,
    darkMode: false,
    notifications: true
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-left">SignalFlow</h1>

      {/* Tab 1: Routines */}
      <section
        id="tab1"
        style={{ display: 'flex', borderBottom: '1px solid #333', paddingTop: '16px' }}
      >
        <div className="w-full bg-[#1e293b]/90 rounded-lg p-4 shadow-sm flex items-center justify-between">
          <div className="
            w-fit max-w-md h-full md:h-auto
            bg-secondary border-l-4 border-br-5
            cursor-default
            transition-colors
            duration-300
            text-right"
          >
            <h2 className="text-base font-semibold text-left mb-1">
              Routines
            </h2>
            <p className="font-mono text-xs text-gray-400 whitespace-pre-wrap leading-relaxed opacity-60">
              Toggle on/off | Delete | Build Rules
            </p>
          </div>
          <span className="flex items-center gap-2 text-sm font-medium text-blue-400">
            <i data-locale="en-US" class="w-3.5 h-3.5 text-blue-600 pulse-glow"></i> Mobile Data / Wi-Fi Only
          </span>
          <button className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            Run Now
            <i data-locale="en-US" class="w-3.5 h-3.5 text-blue-500"></i>
          </button>
        </div>

        <div className="mt-4 w-full glass p-3 inline-block rounded-lg hover:shadow-md transition-shadow">
          <label className="block text-lg text-gray-200 font-medium mb-3">Rule Builder</label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            <div className="space-y-1.5 pt-2">
              <label className="inline-block px-3 py-1.5 text-xs font-semibold bg-gray-800 rounded badge">
                Manual
              </label>
              <input type="checkbox" readOnly />
            </div>
            <div className="space-y-1.5 pt-2">
              <label className="inline-block px-3 py-1.5 text-xs font-semibold bg-gray-800 rounded badge">
                Interval
              </label>
              <input type="checkbox" readOnly />
            </div>
            <div className="space-y-1.5 pt-2">
              <label className="inline-block px-3 py-1.5 text-xs font-semibold bg-gray-800 rounded badge">
                Back Online
              </label>
              <input type="checkbox" readOnly />
            </div>
            <div className="space-y-1.5 pt-2">
              <label className="inline-block px-3 py-1.5 text-xs font-semibold bg-gray-800 rounded badge">
                Allow on Mobile Data
              </label>
              <input type="checkbox" readOnly />
            </div>
            <div className="space-y-1.5 pt-2">
              <label className="inline-block px-3 py-1.5 text-xs font-semibold bg-gray-800 rounded badge">
                HTTP Method
              </label>
              <select className="select malignedsel px-2 py-1.5">
                <option>HTTP GET</option>
                <option>HTTP POST</option>
              </select>
            </div>
          </div>
          <button className="mt-4 bg-red-600 px-4 py-2 text-sm font-bold text-white rounded-lg hover:bg-red-700 transition-colors">
            +
          </button>
        </div>
      </section>

      {/* Tab 2: Queue & Logs - hidden by default */}
      <section id="tab2" style={{ display: 'none' }} />

      {/* Tab 3: Settings (hidden) */}
      <section id="tab3" style={{ display: 'none' }} />

      {/* Bottom section for queues and logs would go here */}
    </div>
  )
}

function Modal({ isOpen, onClose, children }) {
  if (!isOpen || typeof window !== 'undefined') return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="plainbg px-4 py-12 flex items-center space-x-4">
        <button onClick={onClose} className="w-10 h-10 rounded bg-black/30 flex items-center justify-center text-gray-400 hover:text-white hover:background-black/20 transition">
          <i data-locale="en-US" className="w-5 h-5 text-white"></i>
        </button>
        {children}
      </div>
    </div>
  )
}

export { App }
export { Modal } from '/src/App'
export { main } from '/'  // main is exported via index
window.main = main
