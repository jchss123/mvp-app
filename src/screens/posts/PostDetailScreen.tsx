import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CommentList from "@components/CommentList";
import CommentInput from "@components/CommentInput";
import {
  useCreateComment,
  useDeleteComment,
  usePost,
  useUpdateComment,
} from "@hooks/usePost";
import { RootStackParamList } from "@navigation/AppNavigator";
import { Post } from "@types";
import { seedCommentsByPostId } from "@data/seedComments";
import { seedPosts } from "@data/seedPosts";
import { useAuth } from "@context/AuthContext";
import { useDeletePost, useUpdatePost } from "@hooks/usePosts";
import { colors, radius, spacing } from "@theme/tokens";
import { formatRelativeTime } from "@utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "PostDetail">;

export default function PostDetailScreen({ route, navigation }: Props) {
  const { postId } = route.params;
  const isDummy = !!postId && postId.startsWith("dummy-");
  const dummyPost = isDummy ? (seedPosts.find((p) => p.id === postId) as Post | undefined) : undefined;
  const { user } = useAuth();
  const { post, comments, loading } = isDummy
    ? {
        post: dummyPost ?? null,
        comments: seedCommentsByPostId[postId as string] ?? [],
        loading: false,
      }
    : usePost(postId as string);
  const createComment = isDummy ? async () => {} : useCreateComment(postId as string);
  const updateComment = isDummy ? async () => {} : useUpdateComment(postId as string);
  const deleteComment = isDummy ? async () => {} : useDeleteComment(postId as string);
  const { updatePost } = isDummy ? { updatePost: async () => {} } : useUpdatePost(postId as string);
  const { deletePost } = isDummy ? { deletePost: async () => {} } : useDeletePost(postId as string);
  const isAuthor = useMemo(
    () => !!post && !!user && post.authorId === user.uid,
    [post, user]
  );
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editTitle, setEditTitle] = useState(post?.title ?? "");
  const [editContent, setEditContent] = useState(post?.content ?? "");
  const createdAtLabel = useMemo(() => {
    if (!post) {
      return "";
    }
    return formatRelativeTime(post.createdAt);
  }, [post?.createdAt?.getTime?.()]);

  useLayoutEffect(() => {
    navigation.setOptions({ title: post?.title ?? "게시글" });
  }, [navigation, post?.title]);

  useEffect(() => {
    if (!editing) {
      setEditTitle(post?.title ?? "");
      setEditContent(post?.content ?? "");
    }
  }, [editing, post?.content, post?.title]);

  const handleUpdatePost = async () => {
    if (!post) {
      return;
    }
    if (!editTitle.trim() || !editContent.trim()) {
      Alert.alert("안내", "제목과 내용을 모두 입력해주세요.");
      return;
    }
    try {
      setSaving(true);
      await updatePost({
        title: editTitle.trim(),
        content: editContent.trim(),
        category: post.category,
      });
      setEditing(false);
    } catch (error: any) {
      Alert.alert(
        "오류",
        error?.message?.toString?.() ?? "게시글을 수정하지 못했습니다."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = () => {
    if (!post) {
      return;
    }
    Alert.alert("게시글 삭제", "게시글을 삭제하시겠어요?", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: async () => {
          try {
            setDeleting(true);
            await deletePost();
            navigation.goBack();
          } catch (error: any) {
            Alert.alert(
              "오류",
              error?.message?.toString?.() ?? "게시글을 삭제하지 못했습니다."
            );
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.loadingContainer}>
        <Text>게시글을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.article}>
          <View style={styles.header}>
            {editing ? (
              <TextInput
                style={[styles.titleInput, styles.inputBase]}
                value={editTitle}
                onChangeText={setEditTitle}
                editable={!saving}
              />
            ) : (
              <Text style={styles.title}>{post.title}</Text>
            )}
            <Text style={styles.meta}>
              {post.authorEmail ?? "익명"} · {createdAtLabel}
            </Text>

            {isAuthor && !isDummy ? (
              <View style={styles.postActions}>
                {editing ? (
                  <>
                    <TouchableOpacity
                      style={[styles.postActionButton, styles.cancelButton]}
                      onPress={() => {
                        setEditing(false);
                        setEditTitle(post.title);
                        setEditContent(post.content);
                      }}
                      disabled={saving}
                    >
                      <Text style={styles.postActionText}>취소</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.postActionButton, styles.saveButton]}
                      onPress={handleUpdatePost}
                      disabled={saving}
                    >
                      <Text style={[styles.postActionText, styles.saveText]}>
                        {saving ? "저장 중..." : "저장"}
                      </Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.postActionButton}
                      onPress={() => setEditing(true)}
                      disabled={deleting}
                    >
                      <Text style={styles.postActionText}>수정</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.postActionButton}
                      onPress={handleDeletePost}
                      disabled={deleting}
                    >
                      <Text style={[styles.postActionText, styles.deleteText]}>
                        {deleting ? "삭제 중..." : "삭제"}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            ) : null}
          </View>

          {post.imageUrl ? (
            <Image source={{ uri: post.imageUrl }} style={styles.image} />
          ) : null}

          {editing ? (
            <TextInput
              style={[styles.bodyInput, styles.inputBase]}
              multiline
              value={editContent}
              onChangeText={setEditContent}
              editable={!saving}
            />
          ) : (
            <Text style={styles.body}>{post.content}</Text>
          )}
        </View>

        <View style={styles.commentsCard}>
          <View style={styles.commentsHeader}>
            <Text style={styles.commentsTitle}>댓글</Text>
            <Text style={styles.commentCount}>{comments.length}개</Text>
          </View>
          <CommentList
            comments={comments}
            currentUserId={user?.uid}
            onUpdateComment={isDummy ? undefined : updateComment}
            onDeleteComment={isDummy ? undefined : deleteComment}
          />
        </View>
      </ScrollView>

      {!isDummy && <CommentInput onSubmit={createComment} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  article: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.md,
    ...(Platform.select({
      web: {
        boxShadow: "0px 24px 45px rgba(15, 23, 42, 0.08)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 12 },
        elevation: 4,
      },
    }) as object),
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  meta: {
    color: colors.subtext,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: radius.md,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  inputBase: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    fontSize: 16,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: "700",
  },
  bodyInput: {
    minHeight: 160,
    textAlignVertical: "top",
  },
  postActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  postActionButton: {
    backgroundColor: colors.muted,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  postActionText: {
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
  commentsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.md,
    ...(Platform.select({
      web: {
        boxShadow: "0px 20px 40px rgba(15, 23, 42, 0.08)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 12 },
        elevation: 4,
      },
    }) as object),
  },
  commentsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  commentCount: {
    color: colors.subtext,
  },
});

