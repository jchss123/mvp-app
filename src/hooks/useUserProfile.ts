import { useCallback, useEffect, useMemo, useState } from "react";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { firestore } from "@services/firebase";
import { UserProfile } from "@types";

function mapProfile(docId: string, data: any): UserProfile {
  return {
    id: docId,
    email: data.email ?? null,
    nickname: data.nickname ?? null,
    bio: data.bio ?? null,
    createdAt: data.createdAt?.toDate?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.() ?? null,
  };
}

type UpdatePayload = {
  nickname: string;
  bio?: string | null;
};

export function useUserProfile(uid?: string | null) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(!!uid);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const docRef = doc(firestore, "users", uid);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setProfile(mapProfile(snapshot.id, snapshot.data()));
        } else {
          setProfile(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [uid]);

  const saveProfile = useCallback(
    async ({ nickname, bio = null }: UpdatePayload) => {
      if (!uid) {
        throw new Error("로그인이 필요합니다.");
      }
      const sanitizedNickname = nickname.trim();
      if (!sanitizedNickname) {
        throw new Error("닉네임을 입력해주세요.");
      }

      const profileRef = doc(firestore, "users", uid);
      await setDoc(
        profileRef,
        {
          nickname: sanitizedNickname,
          bio: bio?.trim?.() ? bio.trim() : null,
          ...(profile?.createdAt
            ? { createdAt: profile.createdAt }
            : { createdAt: serverTimestamp() }),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    },
    [profile?.createdAt, uid]
  );

  return useMemo(
    () => ({
      profile,
      loading,
      error,
      saveProfile,
    }),
    [profile, loading, error, saveProfile]
  );
}


