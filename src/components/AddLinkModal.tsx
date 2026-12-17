import * as Clipboard from 'expo-clipboard';
import { ClipboardPaste, Link2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';

interface AddLinkModalProps {
  visible: boolean;
  initialValue?: string;
  onClose: () => void;
  onSubmitUrl: (
    rawInput: string,
    options?: { contentText?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
}

export function AddLinkModal({
  visible,
  initialValue = '',
  onClose,
  onSubmitUrl,
}: AddLinkModalProps) {
  const { colors, fonts, radii } = useEditorialTheme();
  const [urlInput, setUrlInput] = useState('');
  const [excerptInput, setExcerptInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isWeb = Platform.OS === 'web';

  useEffect(() => {
    if (visible) {
      setUrlInput(initialValue);
      setExcerptInput('');
      setErrorMsg(null);
      setSubmitting(false);
    }
  }, [visible, initialValue]);

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text) {
        setUrlInput(text.trim());
        setErrorMsg(null);
      }
    } catch {
      setErrorMsg('無法讀取剪貼簿，請手動貼上連結');
    }
  };

  const handleSubmit = async () => {
    if (!urlInput.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    const result = await onSubmitUrl(
      urlInput,
      excerptInput.trim() ? { contentText: excerptInput.trim() } : undefined
    );
    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(result.error ?? '連結格式不正確');
      return;
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={onClose}
        />

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.bgCanvas,
              borderColor: colors.borderSubtle,
              borderRadius: radii.xl,
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleCluster}>
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: colors.accentSoft, borderRadius: radii.sm },
                ]}
              >
                <Link2 size={16} color={colors.accent} />
              </View>
              <Text
                style={[
                  styles.title,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                手動收藏 Threads 貼文
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={18} color={colors.textMuted} />
            </Pressable>
          </View>

          <Text
            style={[
              styles.desc,
              { color: colors.textSecondary, fontFamily: fonts.sansRegular },
            ]}
          >
            貼上 threads.net 或 threads.com 連結（也可直接貼上含網址的分享文字）。
          </Text>

          <TextInput
            value={urlInput}
            onChangeText={(t) => {
              setUrlInput(t);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="https://www.threads.com/@username/post/..."
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => void handleSubmit()}
            style={[
              styles.input,
              {
                backgroundColor: colors.bgCard,
                borderColor: errorMsg ? colors.danger : colors.borderSubtle,
                borderRadius: radii.md,
                color: colors.textPrimary,
                fontFamily: fonts.sansRegular,
              },
            ]}
          />

          {isWeb ? (
            <TextInput
              value={excerptInput}
              onChangeText={setExcerptInput}
              placeholder="貼文重點或原文摘錄（選填・方便日後關鍵字全文搜尋）"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[
                styles.excerptInput,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.md,
                  color: colors.textPrimary,
                  fontFamily: fonts.sansRegular,
                },
              ]}
            />
          ) : null}

          {errorMsg ? (
            <Text
              style={[
                styles.errorText,
                { color: colors.danger, fontFamily: fonts.sansRegular },
              ]}
            >
              {errorMsg}
            </Text>
          ) : null}

          <View style={styles.btnRow}>
            <Pressable
              onPress={() => void handlePaste()}
              style={({ pressed }) => [
                styles.pasteBtn,
                {
                  backgroundColor: colors.bgSurface,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <ClipboardPaste size={15} color={colors.textSecondary} />
              <Text
                style={[
                  styles.pasteText,
                  { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                ]}
              >
                從剪貼簿貼上
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={!urlInput.trim() || submitting}
              style={({ pressed }) => [
                styles.submitBtn,
                {
                  backgroundColor: urlInput.trim() ? colors.accent : colors.borderSubtle,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.submitText,
                  {
                    color: urlInput.trim() ? colors.textOnAccent : colors.textMuted,
                    fontFamily: fonts.sansBold, fontWeight: '700',
                  },
                ]}
              >
                {submitting ? '儲存中…' : '立即收藏'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    borderWidth: 1,
    padding: 20,
    gap: 12,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  iconBadge: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17.5,
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
  },
  excerptInput: {
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13.5,
    minHeight: 74,
  },
  errorText: {
    fontSize: 12.5,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    gap: 10,
  },
  pasteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pasteText: {
    fontSize: 13,
  },
  submitBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  submitText: {
    fontSize: 13.5,
  },
});
