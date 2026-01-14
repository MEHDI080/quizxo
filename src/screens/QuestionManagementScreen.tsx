import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, Modal, TextInput, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { RootStackParamList } from '../types/navigation';
import { getAllCategories, getAllQuestions, addQuestion, updateQuestion, deleteQuestion } from '../storage/adminStorage'; // Keep for now
import { QuestionService } from '../services/questionService';
import { CategoryService } from '../services/categoryService';
import type { CategoryManagement, QuestionManagement } from '../types/admin';
import { Timestamp } from 'firebase/firestore';
import { colors } from '../theme/colors';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';

type Props = NativeStackScreenProps<RootStackParamList, 'QuestionManagement'>;

const OptionInput = React.memo(({ index, value, onChange }: { index: number; value: string; onChange: (text: string) => void }) => (
  <View style={styles.optionInputContainer}>
    <Text style={styles.optionLabel}>Option {index + 1}</Text>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChange}
      placeholder={`Entrez l'option ${index + 1}`}
      placeholderTextColor={colors.textMuted}
    />
  </View>
));

export function QuestionManagementScreen({ navigation }: Props) {
  const [categories, setCategories] = useState<CategoryManagement[]>([]);
  const [questions, setQuestions] = useState<QuestionManagement[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<QuestionManagement[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionManagement | null>(null);
  const [formData, setFormData] = useState({
    categoryId: '',
    question: '',
    options: ['', '', '', '', ''],
    correctAnswer: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    type: 'multiple' as 'multiple' | 'boolean'
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      const filtered = questions.filter(q => q.categoryId === selectedCategory);
      setFilteredQuestions(filtered);
    } else {
      setFilteredQuestions(questions);
    }
  }, [selectedCategory, questions]);

  const loadData = async () => {
    try {
      // Fetch from Firebase via Services
      const [categoryList, questionList] = await Promise.all([
        CategoryService.getAllCategories(true), // Include inactive categories for admin
        QuestionService.getAllQuestions()
      ]);
      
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

      const formattedQuestions: QuestionManagement[] = questionList.map((q: any) => ({
        id: q.id,
        categoryId: q.categoryId,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        difficulty: q.difficulty,
        type: q.type,
        isActive: q.isActive !== false,
        createdAt: q.createdAt instanceof Timestamp ? q.createdAt.toDate() : new Date(q.createdAt || Date.now()),
        updatedAt: q.updatedAt instanceof Timestamp ? q.updatedAt.toDate() : new Date(q.updatedAt || Date.now())
      }));

      setCategories(formattedCategories);
      setQuestions(formattedQuestions);
      setFilteredQuestions(formattedQuestions);
    } catch (error) {
      console.error('Failed to load data:', error);
      Alert.alert('Erreur', 'Impossible de charger les données depuis Firebase');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddQuestion = async () => {
    if (!formData.categoryId || !formData.question.trim() || !formData.correctAnswer.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    const validOptions = formData.options.filter(opt => opt.trim());
    if (formData.type === 'multiple' && validOptions.length < 2) {
      Alert.alert('Erreur', 'Veuillez ajouter au moins 2 options pour une question à choix multiples');
      return;
    }

    if (formData.type === 'boolean' && validOptions.length !== 2) {
      Alert.alert('Erreur', 'Une question booléenne doit avoir exactement 2 options (Vrai/Faux)');
      return;
    }

    try {
      await QuestionService.createQuestion({
        categoryId: formData.categoryId,
        question: formData.question.trim(),
        options: validOptions,
        correctAnswer: formData.correctAnswer.trim(),
        difficulty: formData.difficulty,
        type: formData.type
      });
      
      setShowAddModal(false);
      resetFormData();
      loadData();
      Alert.alert('Succès', 'Question ajoutée avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Échec de l\'ajout de la question');
    }
  };

  const handleUpdateQuestion = async () => {
    if (!selectedQuestion || !formData.categoryId || !formData.question.trim() || !formData.correctAnswer.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    const validOptions = formData.options.filter(opt => opt.trim());
    if (formData.type === 'multiple' && validOptions.length < 2) {
      Alert.alert('Erreur', 'Veuillez ajouter au moins 2 options pour une question à choix multiples');
      return;
    }

    try {
      await QuestionService.updateQuestion(selectedQuestion.id, {
        categoryId: formData.categoryId,
        question: formData.question.trim(),
        options: validOptions,
        correctAnswer: formData.correctAnswer.trim(),
        difficulty: formData.difficulty,
        type: formData.type,
        isActive: selectedQuestion.isActive
      });
      
      setShowEditModal(false);
      setSelectedQuestion(null);
      resetFormData();
      loadData();
      Alert.alert('Succès', 'Question mise à jour avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la mise à jour de la question');
    }
  };

  const handleDeleteQuestion = (question: QuestionManagement) => {
    Alert.alert(
      'Confirmation',
      'Êtes-vous sûr de vouloir supprimer cette question ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await QuestionService.deleteQuestion(question.id);
              loadData();
              Alert.alert('Succès', 'Question supprimée avec succès');
            } catch (error) {
              Alert.alert('Erreur', 'Échec de la suppression de la question');
            }
          }
        }
      ]
    );
  };

  const toggleQuestionStatus = async (question: QuestionManagement) => {
    try {
      await updateQuestion(question.id, { isActive: !question.isActive });
      loadData();
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la mise à jour du statut');
    }
  };

  const openEditModal = (question: QuestionManagement) => {
    setSelectedQuestion(question);
    setFormData({
      categoryId: question.categoryId,
      question: question.question,
      options: [...question.options, '', '', '', ''].slice(0, 4),
      correctAnswer: question.correctAnswer,
      difficulty: question.difficulty,
      type: question.type
    });
    setShowEditModal(true);
  };

  const resetFormData = () => {
    setFormData({
      categoryId: '',
      question: '',
      options: ['', '', '', '', ''],
      correctAnswer: '',
      difficulty: 'medium',
      type: 'multiple'
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return colors.success;
      case 'medium': return colors.warning;
      case 'hard': return colors.danger;
      default: return colors.textMuted;
    }
  };

  const QuestionCard = ({ question }: { question: QuestionManagement }) => {
    const category = categories.find(c => c.id === question.categoryId);
    const difficultyColor = getDifficultyColor(question.difficulty);

    return (
      <GlassCard variant="default" style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <View style={styles.questionInfo}>
            <View style={styles.questionMeta}>
              <Text style={[styles.difficultyBadge, { backgroundColor: `${difficultyColor}20`, color: difficultyColor }]}>
                {question.difficulty.toUpperCase()}
              </Text>
              <Text style={[styles.typeBadge, { backgroundColor: `${colors.primary}20`, color: colors.primary }]}>
                {question.type === 'multiple' ? 'MULTIPLE' : 'BOOLEAN'}
              </Text>
            </View>
            <AnimatedText 
              variant="default" 
              size="sm" 
              weight="semibold"
              style={styles.categoryName}
            >
              {category?.title || 'Inconnue'}
            </AnimatedText>
          </View>
          <View style={styles.questionActions}>
            <TouchableOpacity
              style={[styles.statusButton, { backgroundColor: question.isActive ? colors.success : colors.danger }]}
              onPress={() => toggleQuestionStatus(question)}
            >
              <Ionicons 
                name={question.isActive ? "checkmark" : "close"} 
                size={12} 
                color={colors.text} 
              />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.questionText}>{question.question}</Text>

        <View style={styles.optionsContainer}>
          {question.options.slice(0, 3).map((option, index) => (
            <View key={index} style={styles.optionItem}>
              <Ionicons 
                name={option === question.correctAnswer ? "checkmark-circle" : "radio-button-off"} 
                size={16} 
                color={option === question.correctAnswer ? colors.success : colors.textMuted} 
              />
              <Text style={styles.optionText}>{option}</Text>
            </View>
          ))}
          {question.options.length > 3 && (
            <Text style={styles.moreOptionsText}>+{question.options.length - 3} autres...</Text>
          )}
        </View>

        <View style={styles.questionFooter}>
          <Text style={styles.createDate}>
            Créée le {new Date(question.createdAt).toLocaleDateString('fr-FR')}
          </Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => openEditModal(question)}
            >
              <Ionicons name="create-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteQuestion(question)}
            >
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    );
  };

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
            Gestion des Questions
          </AnimatedText>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryFilter}
        >
          <TouchableOpacity
            style={[
              styles.categoryFilterItem,
              selectedCategory === '' && styles.categoryFilterItemSelected
            ]}
            onPress={() => setSelectedCategory('')}
          >
            <Text style={[
              styles.categoryFilterText,
              selectedCategory === '' && styles.categoryFilterTextSelected
            ]}>Toutes</Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryFilterItem,
                selectedCategory === category.id && styles.categoryFilterItemSelected
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Text style={[
                styles.categoryFilterText,
                selectedCategory === category.id && styles.categoryFilterTextSelected
              ]}>{category.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Questions List */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Chargement...</Text>
          </View>
        ) : filteredQuestions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="help-circle-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>
              {selectedCategory ? 'Aucune question dans cette catégorie' : 'Aucune question trouvée'}
            </Text>
          </View>
        ) : (
          filteredQuestions.map((question) => (
            <QuestionCard key={question.id} question={question} />
          ))
        )}
      </ScrollView>

      {/* Add Question Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowAddModal(false);
          resetFormData();
        }}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="default" style={StyleSheet.flatten([styles.modalContent, { backgroundColor: colors.bgTop }])}>
            <AnimatedText 
              variant="default" 
              size="lg" 
              weight="semibold"
              style={styles.modalTitle}
            >
              Ajouter une Question
            </AnimatedText>
            
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Catégorie *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 50 }}>
                  {categories.map(cat => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryFilterItem,
                        formData.categoryId === cat.id && styles.categoryFilterItemSelected,
                        { marginRight: 8 }
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, categoryId: cat.id }))}
                    >
                      <Text style={styles.categoryFilterText}>{cat.title}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Question *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.question}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, question: text }))}
                  placeholder="Entrez la question"
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Type de question</Text>
                <View style={styles.typeSelector}>
                  {(['multiple', 'boolean'] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        formData.type === type && styles.typeOptionSelected
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, type }))}
                    >
                      <Text style={styles.typeOptionText}>
                        {type === 'multiple' ? 'Choix multiples' : 'Vrai/Faux'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Difficulté</Text>
                <View style={styles.difficultySelector}>
                  {(['easy', 'medium', 'hard'] as const).map((difficulty) => (
                    <TouchableOpacity
                      key={difficulty}
                      style={[
                        styles.difficultyOption,
                        { backgroundColor: getDifficultyColor(difficulty) },
                        formData.difficulty === difficulty && styles.difficultyOptionSelected
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, difficulty }))}
                    >
                      <Text style={styles.difficultyOptionText}>
                        {difficulty === 'easy' ? 'Facile' : difficulty === 'medium' ? 'Moyen' : 'Difficile'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Options</Text>
                {formData.options.slice(0, formData.type === 'boolean' ? 2 : 4).map((option, index) => (
                  <OptionInput
                    key={index}
                    index={index}
                    value={option}
                    onChange={(text) => {
                      setFormData(prev => {
                        const newOptions = [...prev.options];
                        newOptions[index] = text;
                        return { ...prev, options: newOptions };
                      });
                    }}
                  />
                ))}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Réponse correcte *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.correctAnswer}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, correctAnswer: text }))}
                  placeholder="Entrez la réponse correcte"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowAddModal(false);
                  resetFormData();
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleAddQuestion}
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

      {/* Edit Question Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowEditModal(false);
          setSelectedQuestion(null);
          resetFormData();
        }}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="default" style={StyleSheet.flatten([styles.modalContent, { backgroundColor: colors.bgTop }])}>
            <AnimatedText 
              variant="default" 
              size="lg" 
              weight="semibold"
              style={styles.modalTitle}
            >
              Modifier la Question
            </AnimatedText>
            
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Catégorie *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 50 }}>
                  {categories.map(cat => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryFilterItem,
                        formData.categoryId === cat.id && styles.categoryFilterItemSelected,
                        { marginRight: 8 }
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, categoryId: cat.id }))}
                    >
                      <Text style={styles.categoryFilterText}>{cat.title}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Question *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.question}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, question: text }))}
                  placeholder="Entrez la question"
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Type de question</Text>
                <View style={styles.typeSelector}>
                  {(['multiple', 'boolean'] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        formData.type === type && styles.typeOptionSelected
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, type }))}
                    >
                      <Text style={styles.typeOptionText}>
                        {type === 'multiple' ? 'Choix multiples' : 'Vrai/Faux'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Difficulté</Text>
                <View style={styles.difficultySelector}>
                  {(['easy', 'medium', 'hard'] as const).map((difficulty) => (
                    <TouchableOpacity
                      key={difficulty}
                      style={[
                        styles.difficultyOption,
                        { backgroundColor: getDifficultyColor(difficulty) },
                        formData.difficulty === difficulty && styles.difficultyOptionSelected
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, difficulty }))}
                    >
                      <Text style={styles.difficultyOptionText}>
                        {difficulty === 'easy' ? 'Facile' : difficulty === 'medium' ? 'Moyen' : 'Difficile'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Options</Text>
                {formData.options.slice(0, formData.type === 'boolean' ? 2 : 4).map((option, index) => (
                  <OptionInput
                    key={index}
                    index={index}
                    value={option}
                    onChange={(text) => {
                      setFormData(prev => {
                        const newOptions = [...prev.options];
                        newOptions[index] = text;
                        return { ...prev, options: newOptions };
                      });
                    }}
                  />
                ))}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Réponse correcte *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.correctAnswer}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, correctAnswer: text }))}
                  placeholder="Entrez la réponse correcte"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowEditModal(false);
                  setSelectedQuestion(null);
                  resetFormData();
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleUpdateQuestion}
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
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  categoryFilter: {
    gap: 8,
  },
  categoryFilterItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  categoryFilterItemSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryFilterText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  categoryFilterTextSelected: {
    color: '#FFFFFF',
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
    textAlign: 'center',
  },
  questionCard: {
    padding: 20,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  questionInfo: {
    flex: 1,
  },
  questionMeta: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 10,
    fontWeight: '700',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 10,
    fontWeight: '700',
  },
  categoryName: {
    fontSize: 14,
    color: colors.textMuted,
  },
  questionActions: {
    alignItems: 'center',
  },
  statusButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    lineHeight: 22,
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
    flex: 1,
  },
  moreOptionsText: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  questionFooter: {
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
  modalScroll: {
    maxHeight: 400,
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
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categorySelectorText: {
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
  },
  typeOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  difficultySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  difficultyOptionSelected: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  difficultyOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  optionInputContainer: {
    marginBottom: 12,
  },
  optionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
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
