import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useTasks } from '@/contexts/TaskContext';
import { Database } from '@/types/supabase';
import { CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react-native';

type Task = Database['public']['Tables']['tasks']['Row'];

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
}

export function TaskCard({ task, onPress }: TaskCardProps) {
  const { colors } = useTheme();
  const { toggleTaskComplete, deleteTask, categories } = useTasks();

  const category = categories.find(c => c.id === task.category_id);

  const priorityColor = colors[task.priority as keyof typeof colors] || colors.textSecondary;

  const formatDate = (date: string | null) => {
    if (!date) return null;
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !task.completed;

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <TouchableOpacity
        style={styles.checkButton}
        onPress={() => toggleTaskComplete(task.id)}
      >
        {task.completed ? (
          <CheckCircle2 size={24} color={colors.success} />
        ) : (
          <Circle size={24} color={colors.textSecondary} />
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.content} onPress={onPress}>
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              { color: colors.text },
              task.completed && styles.completedText,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          {category && (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: category.color + '20', borderColor: category.color },
              ]}
            >
              <Text style={[styles.categoryText, { color: category.color }]}>
                {category.name}
              </Text>
            </View>
          )}
        </View>

        {task.description ? (
          <Text
            style={[styles.description, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {task.description}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <View style={styles.metadata}>
            {task.due_date && (
              <View style={styles.metaItem}>
                <Clock
                  size={14}
                  color={isOverdue ? colors.danger : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: isOverdue ? colors.danger : colors.textSecondary },
                  ]}
                >
                  {formatDate(task.due_date)}
                </Text>
              </View>
            )}
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: priorityColor },
              ]}
            />
          </View>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteTask(task.id)}
          >
            <Trash2 size={18} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  checkButton: {
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    lineHeight: 22,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  deleteButton: {
    padding: 4,
  },
});
