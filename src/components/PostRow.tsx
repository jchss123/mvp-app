import { Post } from "@types";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, radius, spacing } from "@theme/tokens";
import { formatRelativeTime } from "@utils/date";

type Props = {
  post: Post;
  onPress?: () => void;
};

const categoryLabels: Record<NonNullable<Post["category"]>, string> = {
  chat: "수다",
  company: "회사",
};

export default function PostRow({ post, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{categoryLabels[post.category ?? "chat"]}</Text>
        </View>
        <Text style={styles.time}>{formatRelativeTime(post.createdAt)}</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {post.title}
      </Text>
      <Text style={styles.preview} numberOfLines={2}>
        {post.content}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.author}>{post.authorEmail ?? "익명"}</Text>
        <View style={styles.metaGroup}>
          {post.imageUrl ? <Text style={styles.meta}>사진 있음</Text> : null}
          <Text style={styles.meta}>댓글 {post.commentCount}개</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
    ...(Platform.select({
      web: {
        boxShadow: "0px 18px 36px rgba(15, 23, 42, 0.08)",
      } as any,
      default: {
        shadowColor: "#0f172a",
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 3,
      },
    }) as object),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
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
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  preview: {
    fontSize: 14,
    color: colors.subtext,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  author: {
    color: colors.text,
    fontWeight: "600",
  },
  metaGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  meta: {
    color: colors.subtext,
    fontSize: 13,
  },
});

