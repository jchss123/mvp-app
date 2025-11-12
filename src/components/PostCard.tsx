import { Post } from "@types";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, radius, spacing } from "@theme/tokens";
import { formatRelativeTime } from "@utils/date";

type Props = {
  post: Post;
  onPress?: () => void;
};

export default function PostCard({ post, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {post.category === "company" ? "회사" : "수다"}
            </Text>
          </View>
          <Text style={styles.time}>{formatRelativeTime(post.createdAt)}</Text>
        </View>
        <Text style={styles.meta}>{post.authorEmail ?? "익명"}</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {post.title}
      </Text>
      <Text style={styles.content} numberOfLines={3}>
        {post.content}
      </Text>

      {post.imageUrl ? (
        <Image source={{ uri: post.imageUrl }} style={styles.image} />
      ) : null}

      <View style={styles.footer}>
        <Text style={styles.commentCount}>댓글 {post.commentCount}개</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
    ...(Platform.select({
      web: {
        boxShadow: "0px 20px 42px rgba(15, 23, 42, 0.08)",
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  badge: {
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  badgeText: {
    color: colors.surface,
    fontWeight: "700",
    fontSize: 12,
  },
  time: {
    color: colors.subtext,
    fontSize: 12,
  },
  meta: {
    color: colors.subtext,
    fontSize: 13,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  content: {
    fontSize: 15,
    color: colors.subtext,
  },
  image: {
    height: 180,
    borderRadius: radius.md,
    marginTop: spacing.sm,
    width: "100%",
  },
  footer: {
    marginTop: spacing.sm,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  commentCount: {
    color: colors.subtext,
    fontWeight: "600",
  },
});

