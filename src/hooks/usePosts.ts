import { useCallback, useEffect, useState } from "react";
import { FirebaseError } from "firebase/app";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  addDoc,
  serverTimestamp,
  updateDoc,
  doc,
  increment,
  QueryDocumentSnapshot,
  DocumentData,
  deleteDoc,
} from "firebase/firestore";
import { firestore } from "@services/firebase";
import { Post } from "@types";
import { useAuth } from "@context/AuthContext";
import { seedPosts } from "@data/seedPosts";
import { seedCommentsByPostId } from "@data/seedComments";

const localPostImages = new Map<string, string>();

export function registerLocalPostImage(postId: string, uri: string) {
  localPostImages.set(postId, uri);
}

export function getLocalPostImage(postId: string) {
  return localPostImages.get(postId) ?? null;
}

export function clearLocalPostImage(postId: string) {
  localPostImages.delete(postId);
}

function mapPost(snapshot: QueryDocumentSnapshot<DocumentData>): Post {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    title: data.title,
    content: data.content,
    imageUrl: data.imageUrl ?? null,
    category: (data.category as Post["category"]) ?? "chat",
    authorId: data.authorId,
    authorEmail: data.authorEmail ?? null,
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    commentCount: data.commentCount ?? 0,
  };
}

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const postsQuery = query(
      collection(firestore, "posts"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const remote = snapshot.docs.map((docSnap) => {
          const post = mapPost(docSnap);
          const localImage = getLocalPostImage(post.id);
          if (localImage) {
            return { ...post, imageUrl: localImage };
          }
          return post;
        });
        // 더미 댓글 수를 실제 더미 댓글 배열 길이로 동기화한 뒤 합치기
        const seeded = seedPosts.map((p) => ({
          ...p,
          commentCount:
            (seedCommentsByPostId[p.id]?.length as number | undefined) ??
            p.commentCount,
        }));
        setPosts([...seeded, ...remote]);
        setLoading(false);
      },
      (err) => {
        const seeded = seedPosts.map((p) => ({
          ...p,
          commentCount:
            (seedCommentsByPostId[p.id]?.length as number | undefined) ??
            p.commentCount,
        }));
        setPosts(seeded);
        setError(err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { posts, loading, error };
}

type CreatePostInput = {
  title: string;
  content: string;
  category?: Post["category"];
};

export function useCreatePost() {
  const { user } = useAuth();

  const createPost = useCallback(
    async ({ title, content, category = "chat" }: CreatePostInput) => {
      if (!user) {
        throw new Error("로그인이 필요합니다.");
      }

      try {
        const docRef = await addDoc(collection(firestore, "posts"), {
          title,
          content,
          category,
          authorId: user.uid,
          authorEmail: user.email ?? null,
          createdAt: serverTimestamp(),
          commentCount: 0,
        });

        return docRef.id;
      } catch (err) {
        if (err instanceof FirebaseError) {
          if (err.code === "permission-denied") {
            throw new Error("게시글을 저장할 권한이 없습니다. 관리자에게 문의해주세요.");
          }
          if (err.code === "unauthenticated") {
            throw new Error("로그인 정보가 만료되었습니다. 다시 로그인 후 시도해주세요.");
          }
        }
        throw err;
      }
    },
    [user]
  );

  return { createPost };
}

export async function incrementCommentCount(postId: string) {
  const postRef = doc(firestore, "posts", postId);
  await updateDoc(postRef, {
    commentCount: increment(1),
  });
}

export async function decrementCommentCount(postId: string) {
  const postRef = doc(firestore, "posts", postId);
  await updateDoc(postRef, {
    commentCount: increment(-1),
  });
}

type UpdatePostInput = {
  title: string;
  content: string;
  category?: Post["category"];
};

export function useUpdatePost(postId: string) {
  const { user } = useAuth();

  const updatePost = useCallback(
    async ({ title, content, category }: UpdatePostInput) => {
      if (!user) {
        throw new Error("로그인이 필요합니다.");
      }

      const postRef = doc(firestore, "posts", postId);

      await updateDoc(postRef, {
        title,
        content,
        ...(category ? { category } : {}),
      });
    },
    [postId, user]
  );

  return { updatePost };
}

export function useDeletePost(postId: string) {
  const { user } = useAuth();

  const deletePostById = useCallback(async () => {
    if (!user) {
      throw new Error("로그인이 필요합니다.");
    }
    const postRef = doc(firestore, "posts", postId);
    await deleteDoc(postRef);
    clearLocalPostImage(postId);
  }, [postId, user]);

  return { deletePost: deletePostById };
}

