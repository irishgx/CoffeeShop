import React from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
  return (
    <div>
      <h1>Test React App</h1>
      <p>If you can see this, React is working!</p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
