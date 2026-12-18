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
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  ImportExport as ImportExportIcon
} from '@mui/icons-material';
import { getQuestions, deleteQuestion } from '../../services/questionService';
import { getCategories } from '../../services/categoryService';

const QuestionList = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, question: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [questionsData, categoriesData] = await Promise.all([
        getQuestions(),
        getCategories()
      ]);

      // Soruları normalize et - farklı formatları standardize et
      const normalizedQuestions = questionsData.map(q => ({
        ...q,
        icerik: q.icerik || q.soru_metni || '',
        secenek_a: q.secenek_a || q.secenekler?.A || q.secenekler?.a || '',
        secenek_b: q.secenek_b || q.secenekler?.B || q.secenekler?.b || '',
        secenek_c: q.secenek_c || q.secenekler?.C || q.secenekler?.c || '',
        secenek_d: q.secenek_d || q.secenekler?.D || q.secenekler?.d || '',
        dogru_cevap: q.dogru_cevap || q.dogru_secenek || '',
        zorluk: q.zorluk || 'Kolay'
      }));

      setQuestions(normalizedQuestions);
      setCategories(categoriesData);
    } catch (err) {
      setError('Veriler yüklenirken hata oluştu');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteQuestion(deleteDialog.question.id);
      setQuestions(questions.filter(q => q.id !== deleteDialog.question.id));
      setDeleteDialog({ open: false, question: null });
    } catch (err) {
      setError('Soru silinirken hata oluştu');
      console.error(err);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.kategori_adi : 'Bilinmeyen';
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'Kolay': 'success',
      'Orta': 'warning',
      'Zor': 'error'
    };
    return colors[difficulty] || 'default';
  };

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.icerik?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         q.secenek_a?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         q.secenek_b?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         q.secenek_c?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         q.secenek_d?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || q.kategori_id === filterCategory;
    const matchesDifficulty = filterDifficulty === 'all' || q.zorluk === filterDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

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
        <Typography variant="h4">Soru Yönetimi</Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<ImportExportIcon />}
            onClick={() => navigate('/questions/import')}
          >
            İçe/Dışa Aktar
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/questions/new')}
          >
            Yeni Soru Ekle
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            placeholder="Soru ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth>
            <InputLabel>Kategori</InputLabel>
            <Select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              label="Kategori"
            >
              <MenuItem value="all">Tümü</MenuItem>
              {categories.map(cat => (
                <MenuItem key={cat.id} value={cat.id}>{cat.kategori_adi}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth>
            <InputLabel>Zorluk</InputLabel>
            <Select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              label="Zorluk"
            >
              <MenuItem value="all">Tümü</MenuItem>
              <MenuItem value="Kolay">Kolay</MenuItem>
              <MenuItem value="Orta">Orta</MenuItem>
              <MenuItem value="Zor">Zor</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Soru İçeriği</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Zorluk</TableCell>
              <TableCell>Puan</TableCell>
              <TableCell>Doğru Cevap</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredQuestions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography variant="body2" color="text.secondary">
                    Soru bulunamadı
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredQuestions.map((question) => (
                <TableRow key={question.id} hover>
                  <TableCell>
                    <Typography variant="body2" noWrap sx={{ maxWidth: '300px' }}>
                      {question.icerik || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>{getCategoryName(question.kategori_id)}</TableCell>
                  <TableCell>
                    <Chip
                      label={question.zorluk}
                      color={getDifficultyColor(question.zorluk)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{question.puan || '-'}</TableCell>
                  <TableCell>
                    <Chip label={question.dogru_cevap} color="primary" size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/questions/edit/${question.id}`)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDeleteDialog({ open: true, question })}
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

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, question: null })}>
        <DialogTitle>Soru Sil</DialogTitle>
        <DialogContent>
          <Typography>
            Bu soruyu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, question: null })}>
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

export default QuestionList;
