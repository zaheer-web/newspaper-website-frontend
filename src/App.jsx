import { Routes, Route, Navigate } from 'react-router-dom';
import SiteLayout from './components/SiteLayout.jsx';
import Home from './pages/Home.jsx';
import ArticlePage from './pages/ArticlePage.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import Login from './admin/Login.jsx';
import Dashboard from './admin/Dashboard.jsx';
import Articles from './admin/Articles.jsx';
import ArticleForm from './admin/ArticleForm.jsx';
import Categories from './admin/Categories.jsx';
import SEOSettings from './admin/SEOSettings.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
function Guard({ children }) { return localStorage.getItem('tnd_token') ? children : <Navigate to="/admin/login" replace />; }
export default function App() {
 return <Routes>
  <Route element={<SiteLayout />}><Route path="/" element={<Home />} /><Route path="/article/:slug" element={<ArticlePage />} /><Route path="/category/:slug" element={<CategoryPage />} /></Route>
  <Route path="/admin/login" element={<Login />} />
  <Route path="/admin" element={<Guard><AdminLayout /></Guard>}>
   <Route index element={<Dashboard />} /><Route path="articles" element={<Articles />} /><Route path="articles/new" element={<ArticleForm />} /><Route path="articles/:id" element={<ArticleForm />} /><Route path="categories" element={<Categories />} /><Route path="seo" element={<SEOSettings />} />
  </Route>
  <Route path="*" element={<Navigate to="/" replace />} />
 </Routes>;
}
