import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import { Home, Portfolio } from './pages';

// Old page links land on the matching section of the list view.
const legacy = ['about', 'experience', 'projects', 'contact'];

const App = () => (
  <Router>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/portfolio" element={<Portfolio />} />
      {legacy.map((id) => (
        <Route key={id} path={`/${id}`} element={<Navigate to={{ pathname: '/portfolio', hash: `#${id}` }} replace />} />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Router>
);

export default App;
