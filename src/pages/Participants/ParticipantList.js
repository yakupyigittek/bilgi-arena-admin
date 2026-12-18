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
  Button
} from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import { getParticipations, formatForCSV } from '../../services/participantService';
import { getQuizzes } from '../../services/quizService';
import Papa from 'papaparse';

const ParticipantList = () => {
  const [quizId, setQuizId] = useState('');
  const [quizzes, setQuizzes] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuizzes();
  }, []);

  useEffect(() => {
    if (quizId) {
      loadParticipants();
    } else {
      setParticipants([]);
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

  const loadParticipants = async () => {
    try {
      setLoading(true);
      const data = await getParticipations(quizId);
      // Puanına göre sırala
      const sorted = data.sort((a, b) => (b.puan || 0) - (a.puan || 0));
      setParticipants(sorted);
    } catch (err) {
      setError('Katılımcılar yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (participants.length === 0) {
      setError('Dışarı aktarılacak veri yok');
      return;
    }

    const csvData = formatForCSV(participants);
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `katilimcilar_${quizId}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Katılımcılar & Puanlar</Typography>
        {quizId && (
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            disabled={participants.length === 0}
          >
            CSV Dışa Aktar
          </Button>
        )}
      </Box>

      <Box mb={3}>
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
                {quiz.baslik || quiz.ad || quiz.quiz_adi || quiz.title || `${quiz.id.substring(0, 8)}...`} ({quiz.durum})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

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
                <TableCell>Sıra</TableCell>
                <TableCell>Kullanıcı Adı</TableCell>
                <TableCell>Email</TableCell>
                <TableCell align="right">Puan</TableCell>
                <TableCell align="right">Doğru</TableCell>
                <TableCell align="right">Yanlış</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {participants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography variant="body2" color="text.secondary">
                      {quizId ? 'Bu quiz için katılımcı bulunamadı' : 'Quiz seçin'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                participants.map((participant, index) => (
                  <TableRow key={participant.id} hover>
                    <TableCell>
                      <Chip
                        label={index + 1}
                        color={index === 0 ? 'primary' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{participant.kullanici?.ad_soyad || '-'}</TableCell>
                    <TableCell>{participant.kullanici?.email || '-'}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="bold">
                        {participant.puan || 0}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Chip label={participant.dogru_sayisi || 0} color="success" size="small" />
                    </TableCell>
                    <TableCell align="right">
                      <Chip label={participant.yanlis_sayisi || 0} color="error" size="small" />
                    </TableCell>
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

export default ParticipantList;
