import { useEffect, useState } from "react";
import {
  doc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  QueryDocumentSnapshot,
  DocumentData,
  DocumentSnapshot,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { firestore } from "@services/firebase";
import { Comment, Post } from "@types";
import { useAuth } from "@context/AuthContext";
import {
  decrementCommentCount,
  getLocalPostImage,
  incrementCommentCount,
} from "@hooks/usePosts";

function mapPost(snapshot: DocumentSnapshot<DocumentData>): Post {
  const data = snapshot.data();
  if (!data) {
    throw new Error("게시글 데이터를 찾을 수 없습니다.");
  }
  return {
    id: snapshot.id,
    title: data.title,
    content: data.content,
    imageUrl: data.imageUrl ?? null,
    authorId: data.authorId,
    authorEmail: data.authorEmail ?? null,
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    commentCount: data.commentCount ?? 0,
  };
}

function mapComment(snapshot: QueryDocumentSnapshot<DocumentData>): Comment {
  const data = snapshot.data();
  if (!data) {
    throw new Error("댓글 데이터를 찾을 수 없습니다.");
  }
  return {
    id: snapshot.id,
    authorId: data.authorId,
    authorEmail: data.authorEmail ?? null,
    content: data.content,
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    updatedAt: data.updatedAt?.toDate?.() ?? null,
  };
}

export function usePost(postId: string) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const postRef = doc(firestore, "posts", postId);
    const unsubscribePost = onSnapshot(postRef, (snapshot) => {
      if (snapshot.exists()) {
        const mapped = mapPost(snapshot);
        const localImage = getLocalPostImage(mapped.id);
        setPost(localImage ? { ...mapped, imageUrl: localImage } : mapped);
      } else {
        setPost(null);
      }
      setLoading(false);
    });

    const commentsQuery = query(
      collection(firestore, "posts", postId, "comments"),
      orderBy("createdAt", "asc")
    );

    const unsubscribeComments = onSnapshot(
      commentsQuery,
      (snapshot) => {
        setComments(
          snapshot.docs.map((docSnap) => mapComment(docSnap))
        );
      }
    );

    return () => {
      unsubscribePost();
      unsubscribeComments();
    };
  }, [postId]);

  return { post, comments, loading };
}

export function useCreateComment(postId: string) {
  const { user } = useAuth();

  return async (content: string) => {
    if (!user) {
      throw new Error("로그인이 필요합니다.");
    }

    const commentRef = collection(firestore, "posts", postId, "comments");

    await addDoc(commentRef, {
      authorId: user.uid,
      authorEmail: user.email ?? null,
      content,
      createdAt: serverTimestamp(),
    });

    await incrementCommentCount(postId);
  };
}

export function useUpdateComment(postId: string) {
  const { user } = useAuth();

  return async (commentId: string, content: string) => {
    if (!user) {
      throw new Error("로그인이 필요합니다.");
    }

    const commentRef = doc(firestore, "posts", postId, "comments", commentId);
    await updateDoc(commentRef, {
      content,
      updatedAt: serverTimestamp(),
    });
  };
}

export function useDeleteComment(postId: string) {
  const { user } = useAuth();

  return async (commentId: string) => {
    if (!user) {
      throw new Error("로그인이 필요합니다.");
    }

    const commentRef = doc(firestore, "posts", postId, "comments", commentId);
    await deleteDoc(commentRef);
    await decrementCommentCount(postId);
  };
}

