import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar';
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import Home from './pages/Home';
import React from 'react';
import ChatBox from './pages/ChatBox';
import Kanban from './pages/Kanban';
import FileUpload from './pages/FileUpload';
import GanttChart from './pages/GanttChart';
import { GanttChartTest } from './pages/GanttChartTest';
import AppLayout from './pages/KanBanLayout';
import KanBanLayout from './pages/KanBanLayout';
import GanttLayout from './pages/GanttLayout';
import FileStorage from './pages/FileStorage';
import FileStorageLayout from './pages/FileStorageLayout';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProjectSidePanel from './pages/ProjectSidePanel';
import Landing from './pages/Landing';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
        <head>
          <meta charSet="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <link href="/src/style.css" rel="stylesheet"></link>
          <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.css"/>
        </head>
      <BrowserRouter>
      <Navbar/>
        <Routes>
          <Route path="/home" element={<Landing/>}/>
          <Route path="/signup" element={<SignUp />} />
          <Route path='/signin' element={<SignIn />} />
          <Route path='/chatbox' element={<ChatBox />} />
          <Route path='/project' element={<ProjectSidePanel></ProjectSidePanel>}></Route>
          <Route path='/kanban' element={<KanBanLayout></KanBanLayout>}></Route>
          <Route path='/gantt' element={<GanttLayout></GanttLayout>}></Route>
          <Route path='/files' element={<FileStorageLayout></FileStorageLayout>}></Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App
