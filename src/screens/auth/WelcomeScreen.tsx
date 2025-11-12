import { Platform, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "@navigation/AppNavigator";
import { colors, spacing, radius } from "@theme/tokens";
import Button from "@components/Button";

type Props = NativeStackScreenProps<AuthStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>C</Text>
        </View>
        <Text style={styles.title}>Community</Text>
        <Text style={styles.subtitle}>
          관심사로 연결되는 따뜻한 커뮤니티 공간에서
          {"\n"}나만의 이야기를 만들어보세요.
        </Text>
      </View>

      <View style={styles.featureCard}>
        <Text style={styles.featureTitle}>지금 시작하면</Text>
        <View style={styles.featureList}>
          <Text style={styles.featureItem}>• 같은 관심사를 가진 사람들과 소통</Text>
          <Text style={styles.featureItem}>• 빠른 피드백과 실시간 대화</Text>
          <Text style={styles.featureItem}>• 개성 있는 프로필로 자신을 표현</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Button variant="primary" onPress={() => navigation.navigate("Login")}>
          로그인
        </Button>
        <Button
          variant="secondary"
          onPress={() => navigation.navigate("Signup")}
          style={{ marginTop: spacing.sm }}
        >
          회원가입
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.xl,
    paddingTop: 64,
    paddingBottom: spacing.xl,
    justifyContent: "center",
    gap: spacing.xl,
  },
  heroCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    ...(Platform.select({
      web: {
        boxShadow: "0px 22px 45px rgba(15, 23, 42, 0.1)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.1,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 12 },
        elevation: 5,
      },
    }) as object),
  },
  logoCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  logoText: {
    color: colors.surface,
    fontSize: 40,
    fontWeight: "800",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    color: colors.subtext,
    textAlign: "center",
    lineHeight: 22,
  },
  featureCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...(Platform.select({
      web: {
        boxShadow: "0px 16px 30px rgba(15, 23, 42, 0.08)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.08,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 12 },
        elevation: 4,
      },
    }) as object),
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  featureList: {
    gap: spacing.xs,
  },
  featureItem: {
    color: colors.subtext,
    fontSize: 15,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
});

