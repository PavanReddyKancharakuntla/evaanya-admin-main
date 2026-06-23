import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminLayout } from './components/Layout/AdminLayout';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Users } from './pages/Users';
import { Leads } from './pages/Leads';
import { Templates } from './pages/Templates';
import { TemplateManager } from './pages/TemplateManager';
import { CategoryManager } from './pages/CategoryManager';
import { Settings } from './pages/Settings';
import './index.css';

console.log('App.tsx loading...');

function App() {
  console.log('App component rendering...');

  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route element={<AdminLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/template-manager" element={<TemplateManager />} />
            <Route path="/category-manager" element={<CategoryManager />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}

export default App;

