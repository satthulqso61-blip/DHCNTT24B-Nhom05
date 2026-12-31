import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={[styles.button, styles.cancel]}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={[styles.button, styles.confirm]}
            >
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.large,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  box: {
    padding: theme.spacing.large,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.card,
  },
  title: { color: theme.colors.text, fontSize: theme.fontSize.subtitle, fontWeight: '700' },
  message: {
    marginTop: theme.spacing.small,
    color: theme.colors.secondaryText,
    fontSize: theme.fontSize.body,
    lineHeight: 22,
  },
  row: { flexDirection: 'row', gap: theme.spacing.small, marginTop: theme.spacing.large },
  button: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.small,
  },
  cancel: { backgroundColor: theme.colors.border },
  confirm: { backgroundColor: theme.colors.danger },
  cancelText: { color: theme.colors.text, fontWeight: '600' },
  confirmText: { color: theme.colors.card, fontWeight: '600' },
});
