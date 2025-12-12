// import { Toaster } from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';
import TaskBoard from './components/pages/TaskManagement'

import "./index.css"
function App() {
  return (
    <>
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 3000,
          style: {
            background: 'white',
            color: '#3b3333ff',
            padding: '16px',
            borderRadius: '8px',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <TaskBoard />
    </>
  );
}

export default App;