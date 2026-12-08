import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import AppRoutes from './routes/AppRoutes';

// App: the outer shell — Navbar on top, routed page content in the
// middle, Footer at the bottom. AppRoutes decides which page renders
// based on the current URL.
function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <AppRoutes />
      </main>
      <Footer />
    </div>
  );
}

export default App;
