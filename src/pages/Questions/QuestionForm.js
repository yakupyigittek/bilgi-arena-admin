import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormLabel
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { addQuestion, updateQuestion, getQuestion } from '../../services/questionService';
import { getCategories } from '../../services/categoryService';
import { getDefaultPoint } from '../../services/questionService';

const QuestionForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  
  const [formData, setFormData] = useState({
    icerik: '',
    secenek_a: '',
    secenek_b: '',
    secenek_c: '',
    secenek_d: '',
    dogru_cevap: 'A',
    kategori_id: '',
    zorluk: 'Kolay',
    puan: 5
  });

  useEffect(() => {
    loadCategories();
    if (isEdit) {
      loadQuestion();
    }
  }, [id]);

  const loadCategories = async () => {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      setError('Kategoriler yüklenemedi');
    }
  };

  const loadQuestion = async () => {
    try {
      setLoading(true);
      const question = await getQuestion(id);
      
      // Soruyu normalize et - farklı formatları standardize et
      const normalizedQuestion = {
        ...question,
        icerik: question.icerik || question.soru_metni || '',
        secenek_a: question.secenek_a || question.secenekler?.A || question.secenekler?.a || '',
        secenek_b: question.secenek_b || question.secenekler?.B || question.secenekler?.b || '',
        secenek_c: question.secenek_c || question.secenekler?.C || question.secenekler?.c || '',
        secenek_d: question.secenek_d || question.secenekler?.D || question.secenekler?.d || '',
        dogru_cevap: question.dogru_cevap || question.dogru_secenek || 'A',
        zorluk: question.zorluk || 'Kolay',
        puan: question.puan || getDefaultPoint(question.zorluk || 'Kolay')
      };
      
      setFormData(normalizedQuestion);
    } catch (err) {
      setError('Soru yüklenemedi');
      console.error('Soru yükleme hatası:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Zorluk değiştiğinde puanı otomatik güncelle
    if (name === 'zorluk') {
      setFormData(prev => ({
        ...prev,
        puan: getDefaultPoint(value)
      }));
    }
  };

  const validateForm = () => {
    if (!formData.icerik.trim()) {
      setError('Soru içeriği gereklidir');
      return false;
    }
    if (!formData.secenek_a.trim() || !formData.secenek_b.trim() || 
        !formData.secenek_c.trim() || !formData.secenek_d.trim()) {
      setError('Tüm seçenekler doldurulmalıdır');
      return false;
    }
    if (!formData.kategori_id) {
      setError('Kategori seçilmelidir');
      return false;
    }
    if (!formData.puan || formData.puan <= 0) {
      setError('Puan pozitif bir sayı olmalıdır');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError('');

      if (isEdit) {
        await updateQuestion(id, formData);
      } else {
        await addQuestion(formData);
      }

      navigate('/questions');
    } catch (err) {
      setError('Soru kaydedilirken hata oluştu');
      console.error(err);
    } finally {
      setSaving(false);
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
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/questions')}
          sx={{ mr: 2 }}
        >
          Geri
        </Button>
        <Typography variant="h4">
          {isEdit ? 'Soru Düzenle' : 'Yeni Soru Ekle'}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Soru İçeriği"
                name="icerik"
                value={formData.icerik}
                onChange={handleChange}
                multiline
                rows={4}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Seçenek A"
                name="secenek_a"
                value={formData.secenek_a}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Seçenek B"
                name="secenek_b"
                value={formData.secenek_b}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Seçenek C"
                name="secenek_c"
                value={formData.secenek_c}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Seçenek D"
                name="secenek_d"
                value={formData.secenek_d}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Doğru Cevap</FormLabel>
                <RadioGroup
                  row
                  name="dogru_cevap"
                  value={formData.dogru_cevap}
                  onChange={handleChange}
                >
                  <FormControlLabel value="A" control={<Radio />} label="A" />
                  <FormControlLabel value="B" control={<Radio />} label="B" />
                  <FormControlLabel value="C" control={<Radio />} label="C" />
                  <FormControlLabel value="D" control={<Radio />} label="D" />
                </RadioGroup>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Kategori</InputLabel>
                <Select
                  name="kategori_id"
                  value={formData.kategori_id}
                  onChange={handleChange}
                  label="Kategori"
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.kategori_adi}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth required>
                <InputLabel>Zorluk</InputLabel>
                <Select
                  name="zorluk"
                  value={formData.zorluk}
                  onChange={handleChange}
                  label="Zorluk"
                >
                  <MenuItem value="Kolay">Kolay</MenuItem>
                  <MenuItem value="Orta">Orta</MenuItem>
                  <MenuItem value="Zor">Zor</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Puan"
                name="puan"
                type="number"
                value={formData.puan}
                onChange={handleChange}
                required
                inputProps={{ min: 1 }}
              />
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" justifyContent="flex-end" gap={2}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/questions')}
                  disabled={saving}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default QuestionForm;

