import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { getQuizzes, deleteQuiz } from '../../services/quizService';
import { getQuizQuestions } from '../../services/quizService';
import { format } from 'date-fns';

const QuizList = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, quiz: null });

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const data = await getQuizzes();
      
      const quizzesWithCount = await Promise.all(
        data.map(async (quiz) => {
          const questions = await getQuizQuestions(quiz.id);
          return { ...quiz, soru_sayisi: questions.length };
        })
      );
      
      setQuizzes(quizzesWithCount);
    } catch (err) {
      setError('Quizler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteQuiz(deleteDialog.quiz.id);
      setQuizzes(quizzes.filter(q => q.id !== deleteDialog.quiz.id));
      setDeleteDialog({ open: false, quiz: null });
    } catch (err) {
      setError('Quiz silinirken hata oluştu');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'planlandı': 'default',
      'aktif': 'success',
      'tamamlandı': 'secondary'
    };
    return colors[status] || 'default';
  };

  const formatDate = (date) => {
    if (!date) return '-';
    try {
      // Firebase Timestamp objesi kontrolü
      if (date.seconds) {
        return format(new Date(date.seconds * 1000), 'dd MMM yyyy HH:mm');
      }
      // String veya Date objesi kontrolü
      return format(new Date(date), 'dd MMM yyyy HH:mm');
    } catch {
      return '-';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Quiz Yönetimi</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/quizzes/new')}
        >
          Yeni Quiz Oluştur
        </Button>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Başlık</TableCell>
              <TableCell>ID</TableCell>
              <TableCell>Başlangıç</TableCell>
              <TableCell>Bitiş</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Soru Sayısı</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {quizzes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary">
                    Henüz quiz oluşturulmamış
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              quizzes.map((quiz) => (
                <TableRow key={quiz.id} hover>
                  <TableCell>{quiz.baslik || '-'}</TableCell>
                  <TableCell>{quiz.id.substring(0, 8)}...</TableCell>
                  <TableCell>{formatDate(quiz.baslangic_zamani)}</TableCell>
                  <TableCell>{formatDate(quiz.bitis_zamani)}</TableCell>
                  <TableCell>
                    <Chip
                      label={quiz.durum}
                      color={getStatusColor(quiz.durum)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{quiz.soru_sayisi || 0}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/quizzes/edit/${quiz.id}`)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDeleteDialog({ open: true, quiz })}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, quiz: null })}>
        <DialogTitle>Quiz Sil</DialogTitle>
        <DialogContent>
          <Typography>
            Bu quiz'i silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, quiz: null })}>
            İptal
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuizList;
