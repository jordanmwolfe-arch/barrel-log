import { HashRouter, Route, Routes } from 'react-router-dom';
import { RiflesProvider } from './store';
import { RifleListPage } from './pages/RifleListPage';
import { RifleDetailPage } from './pages/RifleDetailPage';

function App() {
  return (
    <RiflesProvider>
      <HashRouter>
        <div className="min-h-screen bg-slate-950 text-slate-100 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
          <Routes>
            <Route path="/" element={<RifleListPage />} />
            <Route path="/rifle/:id" element={<RifleDetailPage />} />
          </Routes>
        </div>
      </HashRouter>
    </RiflesProvider>
  );
}

export default App;
