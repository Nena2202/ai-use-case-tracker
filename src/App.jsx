import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MyUseCases from './pages/MyUseCases'
import NewUseCase from './pages/NewUseCase'
import EditUseCase from './pages/EditUseCase'
import Review from './pages/Review'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import PrismaDemo from './components/ui/prisma-hero.demo'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      {/* Public preview of the Prisma hero component (no login needed) */}
      <Route path="/prisma" element={<PrismaDemo />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<MyUseCases />} />
          <Route path="/use-cases/new" element={<NewUseCase />} />
          <Route path="/use-cases/:id/edit" element={<EditUseCase />} />
          <Route element={<ProtectedRoute requireManager />}>
            <Route path="/review" element={<Review />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
