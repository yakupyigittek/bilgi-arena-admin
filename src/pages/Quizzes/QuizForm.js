import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  Grid,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Checkbox,
  Chip
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { createQuiz, updateQuiz, getQuiz, getQuizQuestions } from '../../services/quizService';
import { getQuestions } from '../../services/questionService';
import { updateQuizQuestions } from '../../services/quizService';
import { getCategories } from '../../services/categoryService';

const QuizForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(''); // Kategori filtresi
  
  const [formData, setFormData] = useState({
    baslik: '',
    baslangic_zamani: '',
    bitis_zamani: '',
    durum: 'planlandı'
  });

  useEffect(() => {
    loadQuestions();
    loadCategories();
    if (isEdit) {
      loadQuiz();
    }
  }, [id]);

  const loadQuestions = async () => {
    try {
      const data = await getQuestions();
      setQuestions(data);
    } catch (err) {
      setError('Sorular yüklenemedi');
    }
  };

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Kategoriler yüklenemedi:', err);
    }
  };

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const quiz = await getQuiz(id);
      setFormData({
        baslik: quiz.baslik || '',
        baslangic_zamani: quiz.baslangic_zamani || '',
        bitis_zamani: quiz.bitis_zamani || '',
        durum: quiz.durum || 'planlandı'
      });

      const quizQuestions = await getQuizQuestions(id);
      setSelectedQuestions(quizQuestions.map(q => q.soru_id));
    } catch (err) {
      setError('Quiz yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuestionToggle = (questionId) => {
    setSelectedQuestions(prev => {
      if (prev.includes(questionId)) {
        return prev.filter(id => id !== questionId);
      } else {
        return [...prev, questionId];
      }
    });
  };

  const validateForm = () => {
    if (!formData.baslik) {
      setError('Başlık gereklidir');
      return false;
    }
    if (!formData.baslangic_zamani || !formData.bitis_zamani) {
      setError('Başlangıç ve bitiş zamanı gereklidir');
      return false;
    }
    if (new Date(formData.baslangic_zamani) >= new Date(formData.bitis_zamani)) {
      setError('Bitiş zamanı başlangıç zamanından sonra olmalıdır');
      return false;
    }
    if (selectedQuestions.length === 0) {
      setError('En az bir soru seçilmelidir');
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
        await updateQuiz(id, formData);
        await updateQuizQuestions(id, selectedQuestions);
      } else {
        await createQuiz(formData, selectedQuestions);
      }

      navigate('/quizzes');
    } catch (err) {
      setError('Quiz kaydedilirken hata oluştu');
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
          onClick={() => navigate('/quizzes')}
          sx={{ mr: 2 }}
        >
          Geri
        </Button>
        <Typography variant="h4">
          {isEdit ? 'Quiz Düzenle' : 'Yeni Quiz Oluştur'}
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
                label="Başlık"
                name="baslik"
                value={formData.baslik}
                onChange={handleChange}
                required
                placeholder="Yarışma başlığını girin"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Başlangıç Zamanı"
                name="baslangic_zamani"
                type="datetime-local"
                value={formData.baslangic_zamani}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Bitiş Zamanı"
                name="bitis_zamani"
                type="datetime-local"
                value={formData.bitis_zamani}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Durum</InputLabel>
                <Select
                  name="durum"
                  value={formData.durum}
                  onChange={handleChange}
                  label="Durum"
                >
                  <MenuItem value="planlandı">Planlandı</MenuItem>
                  <MenuItem value="aktif">Aktif</MenuItem>
                  <MenuItem value="tamamlandı">Tamamlandı</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Sorular ({selectedQuestions.length} seçili)
                </Typography>
                
                {selectedCategory && (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const categoryQuestions = questions
                        .filter(q => q.kategori_id === selectedCategory)
                        .map(q => q.id);
                      
                      const allSelected = categoryQuestions.every(id => 
                        selectedQuestions.includes(id)
                      );
                      
                      if (allSelected) {
                        // Hepsini kaldır
                        setSelectedQuestions(prev => 
                          prev.filter(id => !categoryQuestions.includes(id))
                        );
                      } else {
                        // Hepsini seç
                        setSelectedQuestions(prev => 
                          [...new Set([...prev, ...categoryQuestions])]
                        );
                      }
                    }}
                  >
                    {questions
                      .filter(q => q.kategori_id === selectedCategory)
                      .every(q => selectedQuestions.includes(q.id))
                      ? 'Tümünü Kaldır'
                      : 'Tümünü Seç'
                    }
                  </Button>
                )}
              </Box>
              
              {/* Kategori Filtresi */}
              <Box sx={{ mb: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Kategori Filtrele (Opsiyonel)</InputLabel>
                  <Select
                    value={selectedCategory}
                    label="Kategori Filtrele (Opsiyonel)"
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <MenuItem value="">Tüm Kategoriler</MenuItem>
                    {categories.map(cat => {
                      const categoryQuestionsCount = questions.filter(q => q.kategori_id === cat.id).length;
                      const selectedCount = questions
                        .filter(q => q.kategori_id === cat.id && selectedQuestions.includes(q.id))
                        .length;
                      
                      return (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.kategori_adi} ({selectedCount}/{categoryQuestionsCount})
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ maxHeight: 500, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                {questions.length === 0 ? (
                  <Box sx={{ p: 2 }}>
                    <Typography color="text.secondary">
                      Henüz soru eklenmemiş
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    {questions
                      .filter(q => !selectedCategory || q.kategori_id === selectedCategory)
                      .map((question) => {
                        const category = categories.find(c => c.id === question.kategori_id);
                        
                        return (
                          <Box
                            key={question.id}
                            onClick={() => handleQuestionToggle(question.id)}
                            sx={{
                              p: 2,
                              borderBottom: 1,
                              borderColor: 'divider',
                              backgroundColor: selectedQuestions.includes(question.id)
                                ? 'action.selected'
                                : 'transparent',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s',
                              '&:hover': {
                                backgroundColor: selectedQuestions.includes(question.id)
                                  ? 'action.selected'
                                  : 'action.hover',
                              },
                              '&:last-child': {
                                borderBottom: 'none',
                              }
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                              <Checkbox
                                checked={selectedQuestions.includes(question.id)}
                                onChange={() => handleQuestionToggle(question.id)}
                                onClick={(e) => e.stopPropagation()}
                                sx={{ mt: 0.5 }}
                              />
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                                  {(question.icerik || question.baslik || question.soru_metni || 'İçeriği Boş Soru')?.substring(0, 120)}
                                  {(question.icerik || question.baslik || question.soru_metni || '')?.length > 120 ? '...' : ''}
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                                  {category && (
                                    <Chip
                                      label={category.kategori_adi}
                                      size="small"
                                      variant="outlined"
                                      color={selectedCategory === question.kategori_id ? 'primary' : 'default'}
                                      sx={{ fontSize: '0.75rem', fontWeight: 600 }}
                                    />
                                  )}
                                  <Chip
                                    label={question.zorluk || 'Belirsiz'}
                                    size="small"
                                    color={
                                      question.zorluk === 'Kolay'
                                        ? 'success'
                                        : question.zorluk === 'Zor'
                                        ? 'error'
                                        : 'warning'
                                    }
                                    sx={{ fontSize: '0.75rem' }}
                                  />
                                  <Chip
                                    label={`${question.puan || 0} puan`}
                                    size="small"
                                    variant="filled"
                                    sx={{ fontSize: '0.75rem' }}
                                  />
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        );
                      })}
                  </Box>
                )}
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" justifyContent="flex-end" gap={2}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/quizzes')}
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

export default QuizForm;

