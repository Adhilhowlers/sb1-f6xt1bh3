import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useTasks } from '@/contexts/TaskContext';
import { ChevronLeft, Calendar, Flag, Folder } from 'lucide-react-native';

export default function TaskFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const { tasks, categories, createTask, updateTask, createCategory } = useTasks();

  const existingTask = id ? tasks.find(t => t.id === id) : null;

  const [title, setTitle] = useState(existingTask?.title || '');
  const [description, setDescription] = useState(existingTask?.description || '');
  const [dueDate, setDueDate] = useState<Date | null>(
    existingTask?.due_date ? new Date(existingTask.due_date) : null
  );
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    existingTask?.priority || 'medium'
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    existingTask?.category_id || null
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleSave = async () => {
    if (!title.trim()) return;

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      due_date: dueDate?.toISOString() || null,
      priority,
      category_id: categoryId,
    };

    if (existingTask) {
      await updateTask(existingTask.id, taskData);
    } else {
      await createTask(taskData);
    }

    router.back();
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    const colors_ = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    const randomColor = colors_[Math.floor(Math.random() * colors_.length)];

    await createCategory({
      name: newCategoryName.trim(),
      color: randomColor,
      icon: 'folder',
    });

    setNewCategoryName('');
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Select date';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDateOptions = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return [
      { label: 'Today', date: today },
      { label: 'Tomorrow', date: tomorrow },
      { label: 'Next Week', date: nextWeek },
    ];
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {existingTask ? 'Edit Task' : 'New Task'}
        </Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={[styles.saveButton, { color: colors.primary }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Title</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="What needs to be done?"
            placeholderTextColor={colors.textSecondary}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Description</Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Add details..."
            placeholderTextColor={colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity
          style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setShowDatePicker(true)}
        >
          <Calendar size={20} color={colors.text} />
          <Text style={[styles.optionLabel, { color: colors.text }]}>Due Date</Text>
          <Text style={[styles.optionValue, { color: colors.textSecondary }]}>
            {formatDate(dueDate)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setShowPriorityPicker(true)}
        >
          <Flag size={20} color={colors[priority]} />
          <Text style={[styles.optionLabel, { color: colors.text }]}>Priority</Text>
          <Text style={[styles.optionValue, { color: colors[priority] }]}>
            {priority.charAt(0).toUpperCase() + priority.slice(1)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setShowCategoryPicker(true)}
        >
          <Folder size={20} color={colors.text} />
          <Text style={[styles.optionLabel, { color: colors.text }]}>Category</Text>
          <Text style={[styles.optionValue, { color: colors.textSecondary }]}>
            {categoryId
              ? categories.find(c => c.id === categoryId)?.name || 'None'
              : 'None'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showDatePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDatePicker(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Due Date</Text>
            {getDateOptions().map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.modalOption,
                  { borderBottomColor: colors.border },
                  index === getDateOptions().length - 1 && styles.lastModalOption,
                ]}
                onPress={() => {
                  setDueDate(option.date);
                  setShowDatePicker(false);
                }}
              >
                <Text style={[styles.modalOptionText, { color: colors.text }]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
            {dueDate && (
              <TouchableOpacity
                style={styles.modalOption}
                onPress={() => {
                  setDueDate(null);
                  setShowDatePicker(false);
                }}
              >
                <Text style={[styles.modalOptionText, { color: colors.danger }]}>
                  Clear Date
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={showPriorityPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPriorityPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPriorityPicker(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Priority</Text>
            {(['low', 'medium', 'high'] as const).map((p, index) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.modalOption,
                  { borderBottomColor: colors.border },
                  index === 2 && styles.lastModalOption,
                ]}
                onPress={() => {
                  setPriority(p);
                  setShowPriorityPicker(false);
                }}
              >
                <Flag size={18} color={colors[p]} />
                <Text style={[styles.modalOptionText, { color: colors.text }]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={showCategoryPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryPicker(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Category</Text>

            <View style={styles.newCategoryContainer}>
              <TextInput
                style={[
                  styles.newCategoryInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="New category name"
                placeholderTextColor={colors.textSecondary}
                value={newCategoryName}
                onChangeText={setNewCategoryName}
              />
              <TouchableOpacity
                style={[styles.addCategoryButton, { backgroundColor: colors.primary }]}
                onPress={handleAddCategory}
              >
                <Text style={styles.addCategoryButtonText}>Add</Text>
              </TouchableOpacity>
            </View>

            {categories.map((cat, index) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.modalOption,
                  { borderBottomColor: colors.border },
                  index === categories.length - 1 && styles.lastModalOption,
                ]}
                onPress={() => {
                  setCategoryId(cat.id);
                  setShowCategoryPicker(false);
                }}
              >
                <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                <Text style={[styles.modalOptionText, { color: colors.text }]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}

            {categoryId && (
              <TouchableOpacity
                style={styles.modalOption}
                onPress={() => {
                  setCategoryId(null);
                  setShowCategoryPicker(false);
                }}
              >
                <Text style={[styles.modalOptionText, { color: colors.danger }]}>
                  Clear Category
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  optionValue: {
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  lastModalOption: {
    borderBottomWidth: 0,
  },
  modalOptionText: {
    fontSize: 16,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  newCategoryContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  newCategoryInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  addCategoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addCategoryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
