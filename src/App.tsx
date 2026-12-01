/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AdminDashboardView } from './components/AdminDashboardView';
import { AttendanceForm } from './components/AttendanceForm';
import { BottomNav } from './components/BottomNav';
import { ChapterDetailView } from './components/ChapterDetailView';
import { ChaptersView } from './components/ChaptersView';
import { FirstTimerForm } from './components/FirstTimerForm';
import { FollowupView } from './components/FollowupView';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { LoginScreen } from './components/LoginScreen';
import { ManualView } from './components/ManualView';
import { MessageAlert } from './components/MessageAlert';
import { MessagesView } from './components/MessagesView';
import { MonitorView } from './components/MonitorView';
import { MyCodeView } from './components/MyCodeView';
import { ProfileView } from './components/ProfileView';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { AppProvider, useApp } from './context/AppContext';

function AppShell() {
  const { loggedIn, view } = useApp();

  if (!loggedIn) {
    return (
      <>
        <LoginScreen />
        <Toast />
      </>
    );
  }

  return (
    <div className="app">
      <TopBar />
      <main className="main-content">
        {view === 'home' && <HomeView />}
        {view === 'firstTimer' && <FirstTimerForm />}
        {view === 'attendance' && <AttendanceForm />}
        {view === 'history' && <HistoryView />}
        {view === 'monitor' && <MonitorView />}
        {view === 'manual' && <ManualView />}
        {view === 'admin' && <AdminDashboardView />}
        {view === 'profile' && <ProfileView />}
        {view === 'chapters' && <ChaptersView />}
        {view === 'chapterDetail' && <ChapterDetailView />}
        {(view === 'messages' || view === 'thread') && <MessagesView />}
        {view === 'followup' && <FollowupView />}
        {view === 'mycode' && <MyCodeView />}
      </main>
      <BottomNav />
      <MessageAlert />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
