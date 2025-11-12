import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "@context/AuthContext";
import { useUserProfile } from "@hooks/useUserProfile";
import Button from "@components/Button";
import { colors, radius, spacing } from "@theme/tokens";

const BIO_LIMIT = 140;

export default function ProfileScreen() {
  const { user, signOutUser } = useAuth();
  const { profile, loading, saveProfile } = useUserProfile(user?.uid);
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) {
      return;
    }
    setNickname(profile.nickname ?? "");
    setBio(profile.bio ?? "");
  }, [profile]);

  const displayNickname = useMemo(() => {
    if (nickname.trim()) {
      return nickname.trim();
    }
    if (profile?.nickname?.trim()) {
      return profile.nickname.trim();
    }
    if (user?.email) {
      return user.email.split("@")[0];
    }
    return "닉네임 없음";
  }, [nickname, profile?.nickname, user?.email]);

  const initials = useMemo(() => {
    const target = displayNickname || user?.email || "";
    return target.trim().slice(0, 1).toUpperCase();
  }, [displayNickname, user?.email]);

  const createdAt = useMemo(() => {
    if (profile?.createdAt instanceof Date) {
      return profile.createdAt.toLocaleDateString("ko-KR");
    }
    const created = user?.metadata?.creationTime
      ? new Date(user.metadata.creationTime)
      : null;
    return created ? created.toLocaleDateString("ko-KR") : "-";
  }, [profile?.createdAt, user?.metadata?.creationTime]);

  async function handleSave() {
    if (!nickname.trim()) {
      Alert.alert("안내", "닉네임을 입력해주세요.");
      return;
    }
    if (bio.length > BIO_LIMIT) {
      Alert.alert("안내", `소개는 ${BIO_LIMIT}자 이내로 작성해주세요.`);
      return;
    }

    try {
      setSaving(true);
      setMessage(null);
      await saveProfile({
        nickname: nickname.trim(),
        bio: bio.trim() ? bio.trim() : null,
      });
      setMessage("프로필이 저장되었습니다.");
    } catch (error: any) {
      Alert.alert(
        "오류",
        error?.message?.toString?.() ?? "프로필을 저장하지 못했습니다."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.nickname}>{displayNickname}</Text>
          <Text style={styles.email}>{user?.email ?? "이메일 없음"}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>프로필 설정</Text>
          <View style={styles.field}>
            <Text style={styles.label}>닉네임</Text>
            <TextInput
              style={styles.input}
              value={nickname}
              onChangeText={setNickname}
              placeholder="닉네임을 입력하세요"
              maxLength={30}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>
              소개 <Text style={styles.labelMuted}>(선택)</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={bio}
              onChangeText={setBio}
              placeholder="나에 대해 짧게 소개해보세요"
              multiline
              maxLength={BIO_LIMIT}
            />
            <Text style={styles.helper}>
              {bio.length}/{BIO_LIMIT}자
            </Text>
          </View>
          {message ? <Text style={styles.success}>{message}</Text> : null}
          <Button onPress={handleSave} disabled={saving || loading}>
            {saving ? "저장 중..." : "프로필 저장"}
          </Button>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>계정 정보</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>이메일</Text>
              <Text style={styles.infoValue}>
                {user?.email ?? "이메일 없음"}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>가입일</Text>
              <Text style={styles.infoValue}>{createdAt}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>UID</Text>
              <Text style={styles.infoValue}>{user?.uid}</Text>
            </View>
          </View>
          <Button
            variant="secondary"
            style={styles.signOutButton}
            onPress={signOutUser}
          >
            로그아웃
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xl,
    ...(Platform.select({
      web: {
        boxShadow: "0px 20px 40px rgba(15, 23, 42, 0.08)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.08,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 12 },
        elevation: 4,
      },
    }) as object),
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  avatarText: {
    color: colors.surface,
    fontSize: 36,
    fontWeight: "800",
  },
  nickname: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  email: {
    color: colors.subtext,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    gap: spacing.md,
    ...(Platform.select({
      web: {
        boxShadow: "0px 12px 30px rgba(15, 23, 42, 0.06)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.05,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 10 },
        elevation: 3,
      },
    }) as object),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  labelMuted: {
    color: colors.subtext,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    backgroundColor: colors.surface,
  },
  bioInput: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  helper: {
    textAlign: "right",
    color: colors.subtext,
    fontSize: 12,
  },
  success: {
    color: colors.success,
    fontWeight: "600",
  },
  infoCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    overflow: "hidden",
  },
  infoRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    color: colors.subtext,
    fontSize: 14,
  },
  infoValue: {
    color: colors.text,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  signOutButton: {
    marginTop: spacing.sm,
  },
});

