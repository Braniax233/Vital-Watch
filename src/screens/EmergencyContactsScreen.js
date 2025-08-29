import React, { useState, useCallback, useEffect } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import {
  Linking,
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StatusBar,
  Dimensions,
  KeyboardAvoidingView,
} from 'react-native';

const { width } = Dimensions.get('window');

// Mock data for initial contacts
const INITIAL_CONTACTS = [
  {
    id: 1,
    name: 'Kofi Benyah',
    relation: 'Father',
    phone: '+233 (020) 187-5092',
    isPrimary: true,
  },
  {
    id: 2,
    name: 'Sarah Johnson',
    relation: 'Emergency Contact',
    phone: '+233 (555) 987-6543',
    isPrimary: false,
  }
];

// Contact Card Component
const ContactCard = ({ contact, onEdit, onDelete, onSetPrimary }) => {
  const handleCall = async () => {
    const phoneNumber = contact.phone.replace(/\D/g, ''); // Remove non-digits
    try {
      const url = `tel:${phoneNumber}`;
      const supported = await Linking.canOpenURL(url);
      
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calls are not supported on this device');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to make phone call');
    }
  };

  return (
    <View style={[styles.contactCard, contact.isPrimary && styles.primaryCard]}>
      {contact.isPrimary && (
        <View style={styles.primaryBadge}>
          <Text style={styles.primaryBadgeText}>PRIMARY</Text>
        </View>
      )}
      
      <TouchableOpacity style={styles.contactInfo} onPress={handleCall}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {contact.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </Text>
        </View>
        
        <View style={styles.contactDetails}>
          <Text style={styles.contactName}>{contact.name}</Text>
          <Text style={styles.contactRelation}>{contact.relation}</Text>
          <Text style={styles.contactPhone}>{contact.phone}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actionButtons}>
        {!contact.isPrimary && (
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#6200ee20' }]}
            onPress={() => onSetPrimary(contact.id)}
          >
            <MaterialIcons name="star" size={20} color="#6200ee" />
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#03dac620' }]}
          onPress={() => onEdit(contact)}
        >
          <MaterialIcons name="edit" size={20} color="#018786" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => onDelete(contact.id)}
        >
          <MaterialIcons name="delete" size={20} color="#b00020" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Contact Form Modal Component
const ContactFormModal = ({ 
  visible, 
  contact, 
  onClose, 
  onSave 
}) => {
  const [formData, setFormData] = useState({
    name: contact?.name || '',
    relation: contact?.relation || '',
    phone: contact?.phone || '',
  });

  const isEditing = !!contact;

  const handleSave = () => {
    if (!formData.name.trim() || !formData.phone.trim() || !formData.relation.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    onSave({
      ...contact,
      ...formData,
      id: contact?.id || Date.now(),
    });
    
    // Reset form
    setFormData({ name: '', relation: '', phone: '' });
  };

  const handleClose = () => {
    setFormData({ name: '', relation: '', phone: '' });
    onClose();
  };

  // Update form when contact prop changes
  React.useEffect(() => {
    if (contact) {
      setFormData({
        name: contact.name || '',
        relation: contact.relation || '',
        phone: contact.phone || '',
      });
    } else {
      setFormData({ name: '', relation: '', phone: '' });
    }
  }, [contact]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        style={styles.modalContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          
          <Text style={styles.modalTitle}>
            {isEditing ? 'Edit Contact' : 'Add Contact'}
          </Text>
          
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="Enter full name"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.inputLabel}>Relation</Text>
            <TextInput
              style={styles.input}
              value={formData.relation}
              onChangeText={(text) => setFormData(prev => ({ ...prev, relation: text }))}
              placeholder="e.g., Mother, Father, Friend, Doctor"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
              placeholder="+1 (555) 123-4567"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formNote}>
            <Text style={styles.noteText}>
              <MaterialIcons name="info" size={16} color="#018786" style={{ marginRight: 8 }} />
              This contact will be notified in case of emergencies. Make sure the phone number is correct.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// Floating Action Button Component
const FloatingActionButton = ({ onPress }) => (
  <TouchableOpacity style={styles.fab} onPress={onPress} activeOpacity={0.8}>
    <Text style={styles.fabText}>+</Text>
  </TouchableOpacity>
);

// Empty State Component
const EmptyState = ({ onAddContact }) => (
  <View style={styles.emptyState}>
    <View style={styles.emptyStateIconContainer}>
      <MaterialIcons name="phone-in-talk" size={64} color="#6200ee" />
    </View>
    <Text style={styles.emptyStateTitle}>No Emergency Contacts</Text>
    <Text style={styles.emptyStateMessage}>
      Add trusted contacts who can be reached in case of emergencies
    </Text>
    <TouchableOpacity style={styles.emptyStateButton} onPress={onAddContact}>
      <Text style={styles.emptyStateButtonText}>Add First Contact</Text>
    </TouchableOpacity>
  </View>
);

// Main Emergency Contacts Screen
const EmergencyContactsScreen = () => {
  // State management (easily replaceable with Firebase later)
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);

  // Request location permission on mount
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
    })();
  }, []);

  // Contact CRUD operations (structured for Firebase integration)
  
  // CREATE/UPDATE contact
  const saveContact = useCallback((contactData) => {
    if (editingContact) {
      // Update existing contact
      setContacts(prev => prev.map(contact => 
        contact.id === contactData.id ? contactData : contact
      ));
    } else {
      // Add new contact
      const newContact = {
        ...contactData,
        isPrimary: contacts.length === 0, // First contact is primary by default
      };
      setContacts(prev => [...prev, newContact]);
    }
    
    setModalVisible(false);
    setEditingContact(null);
  }, [editingContact, contacts.length]);

  // DELETE contact
  const deleteContact = useCallback((contactId) => {
    Alert.alert(
      'Delete Contact',
      'Are you sure you want to remove this emergency contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setContacts(prev => {
              const filtered = prev.filter(contact => contact.id !== contactId);
              // If we deleted the primary contact, make the first remaining contact primary
              if (filtered.length > 0 && !filtered.some(c => c.isPrimary)) {
                filtered[0].isPrimary = true;
              }
              return filtered;
            });
          },
        },
      ]
    );
  }, []);

  // SET PRIMARY contact
  const setPrimaryContact = useCallback((contactId) => {
    setContacts(prev => prev.map(contact => ({
      ...contact,
      isPrimary: contact.id === contactId
    })));
  }, []);

  // Modal handlers
  const handleAddContact = useCallback(() => {
    setEditingContact(null);
    setModalVisible(true);
  }, []);

  const handleEditContact = useCallback((contact) => {
    setEditingContact(contact);
    setModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setEditingContact(null);
  }, []);

  // Handle emergency call to primary contact
  const handleEmergencyCall = useCallback(async () => {
    const primaryContact = contacts.find(c => c.isPrimary);
    if (!primaryContact) {
      Alert.alert('No Primary Contact', 'Please set a primary emergency contact first.');
      return;
    }

    try {
      const phoneNumber = primaryContact.phone.replace(/\D/g, '');
      const url = `tel:${phoneNumber}`;
      const supported = await Linking.canOpenURL(url);
      
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calls are not supported on this device');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to make emergency call');
    }
  }, [contacts]);

  // Handle location sharing with all contacts
  const handleShareLocation = useCallback(async () => {
    if (!locationPermission) {
      Alert.alert('Permission Required', 'Please enable location access to share your location.');
      return;
    }

    try {
      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High
      });

      // Check if SMS is available
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Error', 'SMS is not available on this device');
        return;
      }

      // Prepare message with location
      const mapsUrl = `https://www.google.com/maps?q=${location.coords.latitude},${location.coords.longitude}`;
      const message = `Emergency Alert: I need help! Here's my current location: ${mapsUrl}`;

      // Get all contact phone numbers
      const phoneNumbers = contacts.map(contact => contact.phone.replace(/\D/g, ''));

      if (phoneNumbers.length === 0) {
        Alert.alert('No Contacts', 'Please add emergency contacts first.');
        return;
      }

      // Send SMS to all contacts
      const { result } = await SMS.sendSMSAsync(phoneNumbers, message);
      
      if (result === 'sent') {
        Alert.alert('Success', 'Location shared with emergency contacts');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share location');
    }
  }, [contacts, locationPermission]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2D3748" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Contacts</Text>
        <Text style={styles.subtitle}>
          {contacts.length === 0 
            ? 'Add trusted contacts for emergencies'
            : `${contacts.length} contact${contacts.length !== 1 ? 's' : ''} added`
          }
        </Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {contacts.length === 0 ? (
          <EmptyState onAddContact={handleAddContact} />
        ) : (
          <>
            {/* Quick Actions */}
            <View style={styles.quickActions}>
              <TouchableOpacity 
                style={[styles.quickActionButton, { borderColor: '#6200ee20', borderWidth: 1 }]}
                onPress={handleEmergencyCall}
              >
                <MaterialIcons name="call" size={24} color="#6200ee" style={styles.quickActionIcon} />
                <Text style={[styles.quickActionText, { color: '#6200ee' }]}>Emergency Call</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.quickActionButton, { borderColor: '#03dac620', borderWidth: 1 }]}
                onPress={handleShareLocation}
              >
                <MaterialIcons name="location-on" size={24} color="#018786" style={styles.quickActionIcon} />
                <Text style={[styles.quickActionText, { color: '#018786' }]}>Share Location</Text>
              </TouchableOpacity>
            </View>

            {/* Contacts List */}
            <ScrollView 
              style={styles.contactsList}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.contactsContent}
            >
              <Text style={styles.sectionTitle}>Your Emergency Contacts</Text>
              
              {contacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  onEdit={handleEditContact}
                  onDelete={deleteContact}
                  onSetPrimary={setPrimaryContact}
                />
              ))}
            </ScrollView>
          </>
        )}
      </View>

      {/* Floating Action Button */}
      <FloatingActionButton onPress={handleAddContact} />

      {/* Contact Form Modal */}
      <ContactFormModal
        visible={modalVisible}
        contact={editingContact}
        onClose={handleCloseModal}
        onSave={saveContact}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  
  // Header Styles
  header: {
    backgroundColor: '#6200ee',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#A0AEC0',
  },

  // Content Styles
  content: {
    flex: 1,
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  quickActionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
  },

  // Contacts List
  contactsList: {
    flex: 1,
  },
  contactsContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },

  // Contact Card Styles
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  primaryCard: {
    borderWidth: 2,
    borderColor: '#6200ee',
  },
  primaryBadge: {
    position: 'absolute',
    top: -8,
    left: 16,
    backgroundColor: '#6200ee',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  primaryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  contactInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 2,
  },
  contactRelation: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: '#4299E1',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F7FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FED7D7',
  },
  actionIcon: {
    fontSize: 16,
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
  },
  cancelButton: {
    fontSize: 16,
    color: '#718096',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4299E1',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formSection: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
  },
  formNote: {
    backgroundColor: '#EBF8FF',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  noteText: {
    fontSize: 14,
    color: '#2B6CB0',
    lineHeight: 20,
  },

  // FAB Styles
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#03dac6',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabText: {
    fontSize: 24,
    fontWeight: '300',
    color: '#FFFFFF',
  },

  // Empty State Styles
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#6200ee20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateMessage: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  emptyStateButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyStateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EmergencyContactsScreen;