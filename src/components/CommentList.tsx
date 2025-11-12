import { useCallback, useEffect, useMemo, useState } from "react";
import { Comment } from "@types";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, radius, spacing } from "@theme/tokens";
import { formatRelativeTime } from "@utils/date";

type Props = {
  comments: Comment[];
  currentUserId?: string | null;
  onUpdateComment?: (commentId: string, content: string) => Promise<void>;
  onDeleteComment?: (commentId: string) => Promise<void>;
};

type CommentItemProps = {
  comment: Comment;
  isOwn: boolean;
  onUpdate?: (commentId: string, content: string) => Promise<void>;
  onDelete?: (commentId: string) => Promise<void>;
};

function CommentItem({ comment, isOwn, onUpdate, onDelete }: CommentItemProps) {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState(comment.content);

  const displayDate = useMemo(() => {
    const reference =
      comment.updatedAt && comment.updatedAt > comment.createdAt
        ? comment.updatedAt
        : comment.createdAt;
    const relative = formatRelativeTime(reference);
    if (comment.updatedAt && comment.updatedAt > comment.createdAt) {
      return `${relative} · 수정됨`;
    }
    return relative;
  }, [comment.createdAt, comment.updatedAt]);

  const resetDraft = useCallback(() => {
    setDraft(comment.content);
    setEditing(false);
  }, [comment.content]);

  useEffect(() => {
    if (!editing) {
      setDraft(comment.content);
    }
  }, [comment.content, editing]);

  const handleSave = useCallback(async () => {
    if (!onUpdate) {
      return;
    }
    if (!draft.trim()) {
      Alert.alert("안내", "댓글 내용을 입력해주세요.");
      return;
    }
    try {
      setLoading(true);
      await onUpdate(comment.id, draft.trim());
      setEditing(false);
    } catch (error: any) {
      Alert.alert(
        "오류",
        error?.message?.toString?.() ?? "댓글을 수정하지 못했습니다."
      );
    } finally {
      setLoading(false);
    }
  }, [comment.id, draft, onUpdate]);

  const handleDelete = useCallback(() => {
    if (!onDelete) {
      return;
    }

    Alert.alert("댓글 삭제", "댓글을 삭제하시겠어요?", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await onDelete(comment.id);
          } catch (error: any) {
            Alert.alert(
              "오류",
              error?.message?.toString?.() ?? "댓글을 삭제하지 못했습니다."
            );
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  }, [comment.id, onDelete]);

  return (
    <View style={styles.comment}>
      <Text style={styles.author}>{comment.authorEmail ?? "익명"}</Text>
      <Text style={styles.date}>{displayDate}</Text>
      {editing ? (
        <TextInput
          style={[styles.content, styles.editInput]}
          multiline
          value={draft}
          onChangeText={setDraft}
          editable={!loading}
        />
      ) : (
        <Text style={styles.content}>{comment.content}</Text>
      )}

      {isOwn ? (
        <View style={styles.actions}>
          {editing ? (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={resetDraft}
                disabled={loading}
              >
                <Text style={styles.actionText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.saveButton]}
                onPress={handleSave}
                disabled={loading}
              >
                <Text style={[styles.actionText, styles.saveText]}>
                  {loading ? "저장 중..." : "저장"}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setEditing(true)}
                disabled={loading}
              >
                <Text style={styles.actionText}>수정</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleDelete}
                disabled={loading}
              >
                <Text style={[styles.actionText, styles.deleteText]}>
                  삭제
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

export default function CommentList({
  comments,
  currentUserId,
  onUpdateComment,
  onDeleteComment,
}: Props) {
  return (
    <FlatList
      data={comments}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <CommentItem
          comment={item}
          isOwn={item.authorId === currentUserId}
          onUpdate={onUpdateComment}
          onDelete={onDeleteComment}
        />
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>아직 댓글이 없습니다.</Text>
        </View>
      }
      contentContainerStyle={
        comments.length === 0 ? styles.emptyContainer : undefined
      }
      scrollEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  comment: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  author: {
    fontWeight: "600",
    color: colors.text,
  },
  date: {
    fontSize: 12,
    color: colors.subtext,
  },
  content: {
    marginTop: spacing.xs,
    fontSize: 15,
    color: colors.text,
  },
  editInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    backgroundColor: colors.bg,
    minHeight: 90,
    textAlignVertical: "top",
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.muted,
  },
  actionText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: colors.brand,
  },
  saveText: {
    color: colors.surface,
  },
  cancelButton: {
    backgroundColor: colors.border,
  },
  deleteText: {
    color: colors.danger,
  },
  empty: {
    padding: spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    color: colors.subtext,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
});

