import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import HomePage from './pages/HomePage'
import MatchPage from './pages/MatchPage'
import LeaguePage from './pages/LeaguePage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Header />
        <div className="main-content">
          <Sidebar />
          <div className="page-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/mac/:id" element={<MatchPage />} />
              <Route path="/lig/:id" element={<LeaguePage />} />
            </Routes>
          </div>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
