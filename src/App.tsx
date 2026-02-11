import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HostPage } from './pages/HostPage';
import { ProspectsPage } from './pages/ProspectsPage';
import { PersonDetailPage } from './pages/PersonDetailPage';
import { AdminPage } from './pages/AdminPage';
import { NavBar } from './components/NavBar';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="pb-20">
          <Routes>
            <Route path="/" element={<Navigate to="/host" replace />} />
            <Route path="/host" element={<HostPage />} />
            <Route path="/prospects" element={<ProspectsPage />} />
            <Route path="/person/:id" element={<PersonDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
          <NavBar />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
