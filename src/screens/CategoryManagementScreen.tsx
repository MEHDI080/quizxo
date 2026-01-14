import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, Modal, TextInput, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { RootStackParamList } from '../types/navigation';
import { getAllCategories, addCategory, updateCategory, deleteCategory } from '../storage/adminStorage'; // Keep for now
import { CategoryService } from '../services/categoryService';
import type { CategoryManagement } from '../types/admin';
import { Timestamp } from 'firebase/firestore';
import { colors } from '../theme/colors';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';

type Props = NativeStackScreenProps<RootStackParamList, 'CategoryManagement'>;

export function CategoryManagementScreen({ navigation }: Props) {
  const [categories, setCategories] = useState<CategoryManagement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryManagement | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    icon: '',
    color: '',
    description: ''
  });

  const iconOptions = [
    'flask', 'book', 'globe', 'musical-notes', 'game-controller', 
    'color-palette', 'desktop', 'football', 'pizza', 'car', 
    'airplane', 'heart', 'star', 'camera'
  ];

  const colorOptions = [
    '#3498DB', '#9B59B6', '#1ABC9C', '#F39C12', 
    '#E74C3C', '#E67E22', '#34495E', '#8E44AD', // Removed duplicate #8E44AD
    '#16A085', '#27AE60', '#2980B9'
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      // Fetch from Firebase via CategoryService
      const categoryList = await CategoryService.getAllCategories();
      
      const formattedCategories: CategoryManagement[] = categoryList.map((c: any) => ({
        id: c.id,
        title: c.title,
        icon: c.icon,
        color: c.color,
        description: c.description || '',
        isActive: c.isActive !== false,
        questionCount: c.questionCount || 0,
        createdAt: c.createdAt instanceof Timestamp ? c.createdAt.toDate() : new Date(c.createdAt || Date.now()),
        updatedAt: c.updatedAt instanceof Timestamp ? c.updatedAt.toDate() : new Date(c.updatedAt || Date.now())
      }));
      
      setCategories(formattedCategories);
    } catch (error) {
      console.error('Failed to load categories:', error);
      Alert.alert('Erreur', 'Impossible de charger les catégories depuis Firebase');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!formData.title.trim() || !formData.icon.trim() || !formData.color.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      await CategoryService.createCategory({
        title: formData.title.trim(),
        icon: formData.icon.trim(),
        color: formData.color.trim(),
        description: formData.description.trim()
      });
      
      setShowAddModal(false);
      setFormData({ title: '', icon: '', color: '', description: '' });
      loadCategories();
      Alert.alert('Succès', 'Catégorie ajoutée avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Échec de l\'ajout de la catégorie');
    }
  };

  const handleUpdateCategory = async () => {
    if (!selectedCategory || !formData.title.trim() || !formData.icon.trim() || !formData.color.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      await CategoryService.updateCategory(selectedCategory.id, {
        title: formData.title.trim(),
        icon: formData.icon.trim(),
        color: formData.color.trim(),
        description: formData.description.trim(),
        isActive: selectedCategory.isActive
      });
      
      setShowEditModal(false);
      setSelectedCategory(null);
      setFormData({ title: '', icon: '', color: '', description: '' });
      loadCategories();
      Alert.alert('Succès', 'Catégorie mise à jour avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la mise à jour de la catégorie');
    }
  };
  
  const handleDeleteCategory = (category: CategoryManagement) => {
    Alert.alert(
      'Confirmation',
      `Êtes-vous sûr de vouloir supprimer la catégorie ${category.title} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await CategoryService.deleteCategory(category.id);
              loadCategories();
              Alert.alert('Succès', 'Catégorie supprimée avec succès');
            } catch (error) {
              Alert.alert('Erreur', 'Échec de la suppression de la catégorie');
            }
          }
        }
      ]
    );
  };

  const toggleCategoryStatus = async (category: CategoryManagement) => {
    try {
      await CategoryService.updateCategory(category.id, { isActive: !category.isActive });
      loadCategories();
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la mise à jour du statut');
    }
  };

  const openEditModal = (category: CategoryManagement) => {
    setSelectedCategory(category);
    setFormData({
      title: category.title,
      icon: category.icon,
      color: category.color,
      description: category.description || ''
    });
    setShowEditModal(true);
  };

  const CategoryCard = ({ category }: { category: CategoryManagement }) => {
    // Fix for "palette" icon warning - migrate to "color-palette" visually
    const iconName = category.icon === 'palette' ? 'color-palette' : category.icon;
    
    return (
    <GlassCard variant="default" style={styles.categoryCard}>
      <View style={styles.categoryHeader}>
        <View style={styles.categoryInfo}>
          <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}>
            <Ionicons name={iconName as any} size={24} color={category.color} />
          </View>
          <View style={styles.categoryDetails}>
            <AnimatedText 
              variant="default" 
              size="md" 
              weight="semibold"
              style={styles.categoryTitle}
            >
              {category.title}
            </AnimatedText>
            <Text style={styles.categoryDescription}>
              {category.description || 'Aucune description'}
            </Text>
          </View>
        </View>
        <View style={styles.categoryActions}>
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: category.isActive ? colors.success : colors.danger }]}
            onPress={() => toggleCategoryStatus(category)}
          >
            <Ionicons 
              name={category.isActive ? "checkmark" : "close"} 
              size={12} 
              color={colors.text} 
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.categoryStats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{category.questionCount}</Text>
          <Text style={styles.statLabel}>Questions</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{category.isActive ? 'Active' : 'Inactive'}</Text>
          <Text style={styles.statLabel}>Statut</Text>
        </View>
      </View>

      <View style={styles.categoryFooter}>
        <Text style={styles.createDate}>
          Créée le {new Date(category.createdAt).toLocaleDateString('fr-FR')}
        </Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(category)}
          >
            <Ionicons name="create-outline" size={16} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteCategory(category)}
          >
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </GlassCard>
  );
  };

  const IconSelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>Icône</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.iconScroll}
      >
        {iconOptions.map((icon) => (
          <TouchableOpacity
            key={icon}
            style={[
              styles.iconOption,
              formData.icon === icon && styles.iconOptionSelected
            ]}
            onPress={() => setFormData({ ...formData, icon })}
          >
            <Ionicons name={icon as any} size={20} color={formData.icon === icon ? colors.text : colors.textMuted} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const ColorSelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>Couleur</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.colorScroll}
      >
        {colorOptions.map((color) => (
          <TouchableOpacity
            key={color}
            style={[
              styles.colorOption,
              { backgroundColor: color },
              formData.color === color && styles.colorOptionSelected
            ]}
            onPress={() => setFormData({ ...formData, color })}
          >
            {formData.color === color && (
              <Ionicons name="checkmark" size={12} color={colors.text} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const AddCategoryModal = () => (
    <Modal
      visible={showAddModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowAddModal(false)}
    >
      <View style={styles.modalOverlay}>
        <GlassCard variant="default" style={styles.modalContent}>
          <AnimatedText 
            variant="default" 
            size="lg" 
            weight="semibold"
            style={styles.modalTitle}
          >
            Ajouter une Catégorie
          </AnimatedText>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Titre *</Text>
            <TextInput
              style={styles.input}
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              placeholder="Entrez le titre de la catégorie"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <IconSelector />
          <ColorSelector />

          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Entrez la description (optionnel)"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowAddModal(false);
                setFormData({ title: '', icon: '', color: '', description: '' });
              }}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleAddCategory}
            >
              <LinearGradient
                colors={[colors.primary, colors.primary2]}
                style={styles.confirmButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.confirmButtonText}>Ajouter</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );

  const EditCategoryModal = () => (
    <Modal
      visible={showEditModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowEditModal(false)}
    >
      <View style={styles.modalOverlay}>
        <GlassCard variant="default" style={styles.modalContent}>
          <AnimatedText 
            variant="default" 
            size="lg" 
            weight="semibold"
            style={styles.modalTitle}
          >
            Modifier la Catégorie
          </AnimatedText>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Titre *</Text>
            <TextInput
              style={styles.input}
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              placeholder="Entrez le titre de la catégorie"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <IconSelector />
          <ColorSelector />

          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Entrez la description (optionnel)"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowEditModal(false);
                setSelectedCategory(null);
                setFormData({ title: '', icon: '', color: '', description: '' });
              }}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleUpdateCategory}
            >
              <LinearGradient
                colors={[colors.primary, colors.primary2]}
                style={styles.confirmButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.confirmButtonText}>Mettre à jour</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bgTop} />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={[colors.bgTop, colors.bgBottom]}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <AnimatedText 
            variant="gradient" 
            size="lg" 
            weight="extrabold"
            style={styles.headerTitle}
          >
            Gestion des Catégories
          </AnimatedText>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories List */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Chargement...</Text>
          </View>
        ) : categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="grid-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>Aucune catégorie trouvée</Text>
          </View>
        ) : (
          categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))
        )}
      </ScrollView>

      {/* Add Category Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="default" style={[styles.modalContent, { backgroundColor: colors.bgTop }]}>
            <AnimatedText 
              variant="default" 
              size="lg" 
              weight="semibold"
              style={styles.modalTitle}
            >
              Ajouter une Catégorie
            </AnimatedText>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Titre *</Text>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                placeholder="Entrez le titre de la catégorie"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Icon Selector Inline */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Icône</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.iconScroll}
              >
                {iconOptions.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconOption,
                      formData.icon === icon && styles.iconOptionSelected
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, icon }))}
                  >
                    <Ionicons name={icon as any} size={20} color={formData.icon === icon ? colors.text : colors.textMuted} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Color Selector Inline */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Couleur</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.colorScroll}
              >
                {colorOptions.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      formData.color === color && styles.colorOptionSelected
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, color }))}
                  >
                    {formData.color === color && (
                      <Ionicons name="checkmark" size={12} color={colors.text} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                placeholder="Entrez la description (optionnel)"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowAddModal(false);
                  setFormData({ title: '', icon: '', color: '', description: '' });
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleAddCategory}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primary2]}
                  style={styles.confirmButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.confirmButtonText}>Ajouter</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* Edit Category Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="default" style={[styles.modalContent, { backgroundColor: colors.bgTop }]}>
            <AnimatedText 
              variant="default" 
              size="lg" 
              weight="semibold"
              style={styles.modalTitle}
            >
              Modifier la Catégorie
            </AnimatedText>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Titre *</Text>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                placeholder="Entrez le titre de la catégorie"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Icon Selector Inline */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Icône</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.iconScroll}
              >
                {iconOptions.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconOption,
                      formData.icon === icon && styles.iconOptionSelected
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, icon }))}
                  >
                    <Ionicons name={icon as any} size={20} color={formData.icon === icon ? colors.text : colors.textMuted} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Color Selector Inline */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Couleur</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.colorScroll}
              >
                {colorOptions.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      formData.color === color && styles.colorOptionSelected
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, color }))}
                  >
                    {formData.color === color && (
                      <Ionicons name="checkmark" size={12} color={colors.text} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                placeholder="Entrez la description (optionnel)"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowEditModal(false);
                  setSelectedCategory(null);
                  setFormData({ title: '', icon: '', color: '', description: '' });
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleUpdateCategory}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primary2]}
                  style={styles.confirmButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.confirmButtonText}>Mettre à jour</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgTop,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    padding: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 16,
    marginTop: 16,
  },
  categoryCard: {
    padding: 20,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 18,
  },
  categoryActions: {
    alignItems: 'center',
  },
  statusButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  categoryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  createDate: {
    fontSize: 12,
    color: colors.textMuted,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    padding: 8,
    backgroundColor: `${colors.primary}20`,
    borderRadius: 8,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: `${colors.danger}20`,
    borderRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 24,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  selectorContainer: {
    marginBottom: 20,
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  iconScroll: {
    gap: 8,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  colorScroll: {
    gap: 8,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorOptionSelected: {
    borderColor: colors.text,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textMuted,
  },
  confirmButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  confirmButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
});
