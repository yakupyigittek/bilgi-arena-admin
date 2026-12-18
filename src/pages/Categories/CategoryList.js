import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Card,
  CardContent,
  Grid,
  IconButton,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory
} from '../../services/categoryService';

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialog, setDialog] = useState({ open: false, mode: 'add', category: null });
  const [formData, setFormData] = useState({ kategori_adi: '', aciklama: '' });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      setError('Kategoriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (mode, category = null) => {
    setDialog({ open: true, mode, category });
    if (category) {
      setFormData({ kategori_adi: category.kategori_adi, aciklama: category.aciklama || '' });
    } else {
      setFormData({ kategori_adi: '', aciklama: '' });
    }
  };

  const handleCloseDialog = () => {
    setDialog({ open: false, mode: 'add', category: null });
    setFormData({ kategori_adi: '', aciklama: '' });
  };

  const handleSave = async () => {
    if (!formData.kategori_adi.trim()) {
      setError('Kategori adı gereklidir');
      return;
    }

    try {
      if (dialog.mode === 'add') {
        await addCategory(formData);
        setSuccess('Kategori başarıyla eklendi');
      } else {
        await updateCategory(dialog.category.id, formData);
        setSuccess('Kategori başarıyla güncellendi');
      }
      handleCloseDialog();
      loadCategories();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Kategori kaydedilirken hata oluştu');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      await deleteCategory(id);
      setSuccess('Kategori başarıyla silindi');
      loadCategories();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Kategori silinirken hata oluştu');
      console.error(err);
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
        <Typography variant="h4">Kategori Yönetimi</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog('add')}
        >
          Yeni Kategori Ekle
        </Button>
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
        {categories.length === 0 ? (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography align="center" color="text.secondary">
                  Henüz kategori eklenmemiş
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ) : (
          categories.map((category) => (
            <Grid item xs={12} md={6} lg={4} key={category.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Typography variant="h6">{category.kategori_adi}</Typography>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('edit', category)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(category.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  {category.aciklama && (
                    <Typography variant="body2" color="text.secondary">
                      {category.aciklama}
                    </Typography>
                  )}
                  <Box mt={2}>
                    <Chip
                      label={`${category.soru_sayisi || 0} soru`}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      <Dialog open={dialog.open} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialog.mode === 'add' ? 'Yeni Kategori Ekle' : 'Kategori Düzenle'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Kategori Adı"
            value={formData.kategori_adi}
            onChange={(e) => setFormData({ ...formData, kategori_adi: e.target.value })}
            margin="normal"
            required
            autoFocus
          />
          <TextField
            fullWidth
            label="Açıklama"
            value={formData.aciklama}
            onChange={(e) => setFormData({ ...formData, aciklama: e.target.value })}
            margin="normal"
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>İptal</Button>
          <Button onClick={handleSave} variant="contained">
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CategoryList;
