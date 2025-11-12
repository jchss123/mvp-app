import { useCallback } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import PostRow from "@components/PostRow";
import { usePosts } from "@hooks/usePosts";
import { RootStackParamList } from "@navigation/AppNavigator";
import { useMemo, useState } from "react";
import Chip from "@components/Chip";
import EmptyState from "@components/EmptyState";
import { colors, radius, spacing } from "@theme/tokens";

type Navigation = NativeStackNavigationProp<RootStackParamList, "Main">;

export default function PostListScreen() {
  const navigation = useNavigation<Navigation>();
  const { posts, loading, error } = usePosts();
  const [category, setCategory] = useState<"chat" | "company">("chat");

  const handlePress = useCallback(
    (postId: string) => {
      navigation.navigate("PostDetail", { postId });
    },
    [navigation]
  );

  const filtered = useMemo(
    () => posts.filter((p) => (p.category ?? "chat") === category),
    [posts, category]
  );

  const header = (
    <View style={styles.headerCard}>
      <View style={styles.headerTop}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>C</Text>
        </View>
        <Text style={styles.greeting}>오늘의 소식</Text>
      </View>
      <Text style={styles.subtitle}>
        {category === "chat"
          ? "가볍게 나누는 일상 이야기와 생각들"
          : "업무와 커리어에 대한 깊이 있는 정보"}
      </Text>
      <View style={styles.tabs}>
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
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostRow post={item} onPress={() => handlePress(item.id)} />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => {}} />
        }
        ListEmptyComponent={
          <EmptyState
            title={error ? "목록을 불러오지 못했습니다." : "아직 글이 없습니다."}
            subtitle={error ? "잠시 후 다시 시도해주세요." : undefined}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    marginBottom: spacing.lg,
    alignItems: "center",
    ...(Platform.select({
      web: {
        boxShadow: "0px 18px 40px rgba(15, 23, 42, 0.08)",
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
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: "800",
  },
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    color: colors.subtext,
    textAlign: "center",
  },
  tabs: {
    marginTop: spacing.sm,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  empty: {
    padding: spacing.xxl,
    alignItems: "center",
  },
  emptyText: {
    color: colors.subtext,
  },
});

