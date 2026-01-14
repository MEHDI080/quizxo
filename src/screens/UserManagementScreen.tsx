import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, Modal, TextInput, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { RootStackParamList } from '../types/navigation';
import { getAllUsers, addUser, updateUser, deleteUser } from '../storage/adminStorage'; // Keep for now if needed, but we will override
import { UserService } from '../services/userService';
import type { UserManagement } from '../types/admin';
import { Timestamp } from 'firebase/firestore';
import { colors } from '../theme/colors';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';

type Props = NativeStackScreenProps<RootStackParamList, 'UserManagement'>;

export function UserManagementScreen({ navigation }: Props) {
  const [users, setUsers] = useState<UserManagement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserManagement | null>(null);
  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      // Fetch from Firebase via UserService
      const userList = await UserService.getAllUsers();
      
      const formattedUsers: UserManagement[] = userList.map((u: any) => ({
        id: u.id,
        userName: u.userName,
        email: u.email,
        createdAt: u.createdAt instanceof Timestamp ? u.createdAt.toDate() : new Date(u.createdAt || Date.now()),
        lastLogin: u.lastLogin instanceof Timestamp ? u.lastLogin.toDate() : (u.lastLogin ? new Date(u.lastLogin) : undefined),
        totalQuizzes: u.totalQuizzes || 0,
        totalScore: u.totalScore || 0,
        averageScore: u.averageScore || 0,
        isActive: u.isActive !== false // Default to true if undefined
      }));
      
      setUsers(formattedUsers);
    } catch (error: any) {
      console.error('Failed to load users:', error);
      if (error.code === 'auth/invalid-credential' || error.message?.includes('invalid-credential')) {
        Alert.alert('Session Expirée', 'Votre session a expiré. Veuillez vous reconnecter.');
      } else if (error.code === 'permission-denied') {
        Alert.alert('Accès Refusé', 'Vous n\'avez pas les permissions nécessaires.');
      } else {
        Alert.alert('Erreur', `Impossible de charger les utilisateurs: ${error.message || 'Erreur inconnue'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUser = async () => {
    if (!formData.userName.trim() || !formData.email.trim() || !formData.password.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    try {
      // NOTE: This only creates the user profile in Firestore. 
      // It does NOT create a Firebase Auth account because the Admin SDK is not available in the client.
      await UserService.createUser({
        userName: formData.userName.trim(),
        email: formData.email.trim(),
        // Password is not stored in Firestore for security
      });
      
      setShowAddModal(false);
      setFormData({ userName: '', email: '', password: '' });
      loadUsers();
      Alert.alert('Succès', 'Utilisateur ajouté (Profil Firestore uniquement)');
    } catch (error) {
      Alert.alert('Erreur', 'Échec de l\'ajout de l\'utilisateur');
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser || !formData.userName.trim() || !formData.email.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    try {
      await UserService.updateUser(selectedUser.id, {
        userName: formData.userName.trim(),
        email: formData.email.trim(),
        // password cannot be updated here for Auth
        isActive: selectedUser.isActive
      });
      
      setShowEditModal(false);
      setSelectedUser(null);
      setFormData({ userName: '', email: '', password: '' });
      loadUsers();
      Alert.alert('Succès', 'Utilisateur mis à jour avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la mise à jour de l\'utilisateur');
    }
  };

  const handleDeleteUser = async (user: UserManagement) => {
    Alert.alert(
      'Confirmer la suppression',
      `Voulez-vous vraiment supprimer l'utilisateur ${user.userName} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await UserService.deleteUser(user.id);
              loadUsers();
              Alert.alert('Succès', 'Utilisateur supprimé');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer l\'utilisateur');
            }
          }
        }
      ]
    );
  };

  const toggleUserStatus = async (user: UserManagement) => {
    try {
      await UserService.updateUser(user.id, { isActive: !user.isActive });
      loadUsers();
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la mise à jour du statut');
    }
  };

  const openEditModal = (user: UserManagement) => {
    setSelectedUser(user);
    setFormData({
      userName: user.userName,
      email: user.email,
      password: ''
    });
    setShowEditModal(true);
  };

  const UserCard = ({ user }: { user: UserManagement }) => (
    <GlassCard variant="default" style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <View style={styles.userAvatar}>
            <Ionicons name="person" size={24} color={colors.text} />
          </View>
          <View style={styles.userDetails}>
            <AnimatedText 
              variant="default" 
              size="md" 
              weight="semibold"
              style={styles.userName}
            >
              {user.userName}
            </AnimatedText>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        </View>
        <View style={styles.userActions}>
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: user.isActive ? colors.success : colors.danger }]}
            onPress={() => toggleUserStatus(user)}
          >
            <Ionicons 
              name={user.isActive ? "checkmark" : "close"} 
              size={12} 
              color={colors.text} 
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.userStats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{user.totalQuizzes}</Text>
          <Text style={styles.statLabel}>Quiz</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{user.totalScore}</Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{user.averageScore}%</Text>
          <Text style={styles.statLabel}>Moyenne</Text>
        </View>
      </View>

      <View style={styles.userFooter}>
        <Text style={styles.joinDate}>
          Rejoint le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
        </Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(user)}
          >
            <Ionicons name="create-outline" size={16} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteUser(user)}
          >
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </GlassCard>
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
            Gestion des Utilisateurs
          </AnimatedText>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Users List */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Chargement...</Text>
          </View>
        ) : users.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>Aucun utilisateur trouvé</Text>
          </View>
        ) : (
          users.map((user) => (
            <UserCard key={user.id} user={user} />
          ))
        )}
      </ScrollView>

      {/* Add User Modal */}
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
              Ajouter un Utilisateur
            </AnimatedText>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nom d'utilisateur</Text>
              <TextInput
                style={styles.input}
                value={formData.userName}
                onChangeText={(text) => setFormData(prev => ({ ...prev, userName: text }))}
                placeholder="Entrez le nom d'utilisateur"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                placeholder="Entrez l'email"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Mot de passe</Text>
              <TextInput
                style={styles.input}
                value={formData.password}
                onChangeText={(text) => setFormData(prev => ({ ...prev, password: text }))}
                placeholder="Entrez le mot de passe"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowAddModal(false);
                  setFormData({ userName: '', email: '', password: '' });
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleAddUser}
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

      {/* Edit User Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="default" style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <AnimatedText 
              variant="default" 
              size="lg" 
              weight="semibold"
              style={styles.modalTitle}
            >
              Modifier l'Utilisateur
            </AnimatedText>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nom d'utilisateur</Text>
              <TextInput
                style={styles.input}
                value={formData.userName}
                onChangeText={(text) => setFormData(prev => ({ ...prev, userName: text }))}
                placeholder="Entrez le nom d'utilisateur"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                placeholder="Entrez l'email"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Nouveau mot de passe (optionnel)</Text>
              <TextInput
                style={styles.input}
                value={formData.password}
                onChangeText={(text) => setFormData(prev => ({ ...prev, password: text }))}
                placeholder="Laissez vide pour ne pas changer"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowEditModal(false);
                  setSelectedUser(null);
                  setFormData({ userName: '', email: '', password: '' });
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleUpdateUser}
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
  userCard: {
    padding: 20,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: colors.textMuted,
  },
  userActions: {
    alignItems: 'center',
  },
  statusButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userStats: {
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
  userFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  joinDate: {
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
