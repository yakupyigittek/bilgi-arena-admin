import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  Input,
  Grid
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CloudUpload as UploadIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import {
  exportQuestions,
  importQuestions,
  exportQuestionsJSON,
  importQuestionsJSON
} from '../../services/importExportService';

const QuestionImport = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      setError('');
      
      if (type === 'csv') {
        const result = await importQuestions(file);
        setSuccess(`${result.successCount} soru başarıyla eklendi. ${result.errorCount} soru atlandı.`);
      } else {
        const text = await file.text();
        const result = await importQuestionsJSON(text);
        setSuccess(`${result.successCount} soru başarıyla eklendi. ${result.errorCount} soru atlandı.`);
      }
      
      setTimeout(() => {
        setSuccess('');
        navigate('/questions');
      }, 2000);
    } catch (err) {
      setError('Dosya yüklenirken hata oluştu');
      console.error(err);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const handleExport = async (type) => {
    try {
      setLoading(true);
      setError('');
      
      let data, filename, mimeType;
      
      if (type === 'csv') {
        data = await exportQuestions();
        filename = 'sorular.csv';
        mimeType = 'text/csv;charset=utf-8;';
      } else {
        data = await exportQuestionsJSON();
        filename = 'sorular.json';
        mimeType = 'application/json';
      }
      
      const blob = new Blob([data], { type: mimeType });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setSuccess('Dışarı aktarma başarılı');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Dışarı aktarma başarısız');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/questions')}
          sx={{ mr: 2 }}
        >
          Geri
        </Button>
        <Typography variant="h4">Soru İçe/Dışa Aktar</Typography>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              CSV Dışa Aktar
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Tüm soruları CSV formatında indirin
            </Typography>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => handleExport('csv')}
              disabled={loading}
              fullWidth
            >
              CSV İndir
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              JSON Dışa Aktar
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Tüm soruları JSON formatında indirin
            </Typography>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => handleExport('json')}
              disabled={loading}
              fullWidth
            >
              JSON İndir
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              CSV İçe Aktar
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              CSV dosyasından soru yükleyin
            </Typography>
            <Input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileUpload(e, 'csv')}
              disabled={loading}
              fullWidth
              sx={{ mb: 2 }}
            />
            {loading && <CircularProgress size={24} />}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              JSON İçe Aktar
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              JSON dosyasından soru yükleyin
            </Typography>
            <Input
              type="file"
              accept=".json"
              onChange={(e) => handleFileUpload(e, 'json')}
              disabled={loading}
              fullWidth
              sx={{ mb: 2 }}
            />
            {loading && <CircularProgress size={24} />}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default QuestionImport;

