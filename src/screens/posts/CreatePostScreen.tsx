import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useCreatePost, registerLocalPostImage } from "@hooks/usePosts";
import { useAuth } from "@context/AuthContext";
import Chip from "@components/Chip";
import Button from "@components/Button";
import { colors, radius, spacing } from "@theme/tokens";

const WRITE_TIMEOUT_MS = 12_000;

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string
): Promise<T> {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error(timeoutMessage));
      }, timeoutMs);
    });

    return (await Promise.race([promise, timeoutPromise])) as T;
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
}

export default function CreatePostScreen() {
  const { user } = useAuth();
  const { createPost } = useCreatePost();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [category, setCategory] = useState<"chat" | "company">("chat");

  async function pickImage() {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("권한 필요", "이미지를 첨부하려면 사진 라이브러리 권한이 필요합니다.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  }

  async function handleSubmit() {
    if (!user) {
      Alert.alert("로그인 필요", "로그인 후 이용해주세요.");
      return;
    }

    if (!title.trim() || !content.trim()) {
      setBanner({ type: "error", message: "제목과 내용을 모두 입력해주세요." });
      return;
    }

    setBanner(null);
    setLoading(true);
    try {
      const postId = await withTimeout(
        createPost({
          title: title.trim(),
          content: content.trim(),
          category,
        }),
        WRITE_TIMEOUT_MS,
        "게시글 저장이 지연되고 있습니다. 잠시 후 다시 시도해주세요."
      );

      if (image && postId) {
        registerLocalPostImage(postId, image);
      }

      setTitle("");
      setContent("");
      setImage(null);
      setLoading(false);
      setBanner({ type: "success", message: "게시글이 등록되었습니다." });
      setTimeout(() => setBanner(null), 1500);
    } catch (error) {
      const message =
        (error as any)?.message?.toString?.() ??
        "게시글 등록 중 오류가 발생했습니다.";
      setBanner({ type: "error", message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>새 글 작성</Text>
            <Text style={styles.heroSubtitle}>
              친구들과 나눌 이야기를 정성껏 작성해보세요.
            </Text>
          </View>

          <View style={styles.card}>
            {banner ? (
              <View
                style={[
                  styles.banner,
                  banner.type === "success" ? styles.bannerSuccess : styles.bannerError,
                ]}
              >
                <Text
                  style={[
                    styles.bannerText,
                    banner.type === "success" ? styles.bannerTextSuccess : styles.bannerTextError,
                  ]}
                >
                  {banner.message}
                </Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>제목</Text>
              <TextInput
                style={styles.input}
                placeholder="제목을 입력하세요"
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>내용</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="내용을 입력하세요"
                value={content}
                multiline
                onChangeText={setContent}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>카테고리</Text>
              <View style={styles.chipsRow}>
                <Chip
                  label="수다커뮤니티"
                  selected={category === "chat"}
                  onPress={() => setCategory("chat")}
                />
                <Chip
                  label="회사 커뮤니티"
                  selected={category === "company"}
                  onPress={() => setCategory("company")}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>이미지</Text>
              <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                <Text style={styles.imageButtonText}>이미지 선택</Text>
              </TouchableOpacity>
              <Text style={styles.helper}>
                이미지는 새로고침 시 사라집니다. 중요한 이미지라면 별도로 보관해주세요.
              </Text>
              {image ? <Image source={{ uri: image }} style={styles.preview} /> : null}
            </View>

            <Button onPress={handleSubmit} disabled={loading} style={styles.submit}>
              {loading ? "등록 중..." : "게시글 등록"}
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.xs,
    ...(Platform.select({
      web: {
        boxShadow: "0px 16px 32px rgba(15, 23, 42, 0.08)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
      },
    }) as object),
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  heroSubtitle: {
    color: colors.subtext,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.lg,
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
  banner: {
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  bannerSuccess: {
    backgroundColor: "#e7f5ee",
  },
  bannerError: {
    backgroundColor: "#fee2e2",
  },
  bannerText: {
    fontSize: 14,
    fontWeight: "600",
  },
  bannerTextSuccess: {
    color: "#065f46",
  },
  bannerTextError: {
    color: "#991b1b",
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    fontWeight: "600",
    fontSize: 15,
    color: colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    fontSize: 16,
  },
  textArea: {
    minHeight: 160,
    textAlignVertical: "top",
  },
  chipsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  imageButton: {
    borderWidth: 1,
    borderColor: colors.brand,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  imageButtonText: {
    color: colors.brand,
    fontWeight: "700",
  },
  helper: {
    fontSize: 12,
    color: colors.subtext,
  },
  preview: {
    width: "100%",
    height: 220,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  submit: {
    marginTop: spacing.md,
  },
});

