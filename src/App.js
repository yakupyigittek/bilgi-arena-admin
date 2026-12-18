import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { CustomThemeProvider, useThemeContext } from "./contexts/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/Layout/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import QuestionList from "./pages/Questions/QuestionList";
import QuestionForm from "./pages/Questions/QuestionForm";
import QuestionImport from "./pages/Questions/QuestionImport";
import QuizList from "./pages/Quizzes/QuizList";
import QuizForm from "./pages/Quizzes/QuizForm";
import CategoryList from "./pages/Categories/CategoryList";
import ParticipantList from "./pages/Participants/ParticipantList";
import AnswerDetails from "./pages/Answers/AnswerDetails";
import Settings from "./pages/Settings/Settings";

const AppRoutes = () => {
  const { theme, toggleTheme } = useThemeContext();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout theme={theme} toggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="questions" element={<QuestionList />} />
          <Route path="questions/new" element={<QuestionForm />} />
          <Route path="questions/edit/:id" element={<QuestionForm />} />
          <Route path="questions/import" element={<QuestionImport />} />
          <Route path="quizzes" element={<QuizList />} />
          <Route path="quizzes/new" element={<QuizForm />} />
          <Route path="quizzes/edit/:id" element={<QuizForm />} />
          <Route path="categories" element={<CategoryList />} />
          <Route path="participants" element={<ParticipantList />} />
          <Route path="answers" element={<AnswerDetails />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

function App() {
  return (
    <CustomThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </CustomThemeProvider>
  );
}

export default App;
