import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid
} from '@mui/material';
import { getUserAnswers } from '../../services/answerService';
import { getQuizzes } from '../../services/quizService';

const AnswerDetails = () => {
  const [quizId, setQuizId] = useState('');
  const [quizzes, setQuizzes] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuizzes();
  }, []);

  useEffect(() => {
    if (quizId) {
      loadAnswers();
    } else {
      setAnswers([]);
    }
  }, [quizId]);

  const loadQuizzes = async () => {
    try {
      const data = await getQuizzes();
      setQuizzes(data);
    } catch (err) {
      setError('Quizler yüklenirken hata oluştu');
    }
  };

  const loadAnswers = async () => {
    try {
      setLoading(true);
      const { getParticipations } = await import('../../services/participantService');
      const participations = await getParticipations(quizId);
      
      const allAnswers = [];
      for (const participation of participations) {
        const partAnswers = await getUserAnswers({ katilim_id: participation.id });
        allAnswers.push(...partAnswers);
      }
      
      setAnswers(allAnswers);
    } catch (err) {
      setError('Cevaplar yüklenirken hata oluştu');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Cevap Detayları
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth>
            <InputLabel>Quiz Seçin</InputLabel>
            <Select
              value={quizId}
              onChange={(e) => setQuizId(e.target.value)}
              label="Quiz Seçin"
            >
              <MenuItem value="">
                <em>Tümü</em>
              </MenuItem>
              {quizzes.map(quiz => (
                <MenuItem key={quiz.id} value={quiz.id}>
                  {quiz.baslik || quiz.id.substring(0, 8)}... ({quiz.durum})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Kullanıcı</TableCell>
                <TableCell>Soru İçeriği</TableCell>
                <TableCell>Verilen Cevap</TableCell>
                <TableCell align="center">Doğru mu?</TableCell>
                <TableCell align="right">Puan</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {answers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography variant="body2" color="text.secondary">
                      {quizId ? 'Cevap bulunamadı' : 'Quiz seçin'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                answers.map((answer) => (
                  <TableRow key={answer.id} hover>
                    <TableCell>{answer.kullanici?.ad_soyad || '-'}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 400 }}>
                        {answer.soru?.icerik?.substring(0, 100)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={answer.verilen_cevap} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={answer.dogru_mu ? 'Evet' : 'Hayır'}
                        color={answer.dogru_mu ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">{answer.alinan_puan || 0}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default AnswerDetails;
