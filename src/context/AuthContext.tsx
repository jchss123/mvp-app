import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  firestore,
  User,
} from "@services/firebase";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

async function ensureUserDocument(user: User | null) {
  if (!user) {
    return;
  }

  try {
    const userRef = doc(firestore, "users", user.uid);
    const snapshot = await getDoc(userRef);
    const fallbackNickname =
      user.displayName ||
      user.email?.split("@")?.[0] ||
      `사용자${user.uid.slice(-4)}`;

    if (!snapshot.exists()) {
      await setDoc(userRef, {
        email: user.email ?? null,
        nickname: fallbackNickname,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const data = snapshot.data();
    if (!data?.nickname) {
      await setDoc(
        userRef,
        {
          nickname: fallbackNickname,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    console.warn("사용자 프로필 초기화 실패:", error);
  }
}

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser: User | null) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        ensureUserDocument(currentUser);
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async signIn(email: string, password: string) {
        try {
          const trimmedEmail = email.trim();
          if (!trimmedEmail || !password) {
            throw new Error("이메일과 비밀번호를 입력해주세요.");
          }
          await signInWithEmailAndPassword(auth, trimmedEmail, password);
        } catch (error: any) {
          console.error("로그인 에러:", error);
          const errorCode = error?.code;
          const errorMessage = error?.message || "로그인에 실패했습니다.";
          
          // Firebase Auth 에러 코드를 한국어로 변환
          if (errorCode === "auth/user-not-found") {
            throw new Error("등록되지 않은 이메일입니다.");
          } else if (errorCode === "auth/wrong-password") {
            throw new Error("비밀번호가 올바르지 않습니다.");
          } else if (errorCode === "auth/invalid-email") {
            throw new Error("유효하지 않은 이메일 형식입니다.");
          } else if (errorCode === "auth/user-disabled") {
            throw new Error("비활성화된 계정입니다.");
          } else if (errorCode === "auth/too-many-requests") {
            throw new Error("너무 많은 시도가 있었습니다. 나중에 다시 시도해주세요.");
          } else if (errorCode === "auth/network-request-failed") {
            throw new Error("네트워크 연결을 확인해주세요.");
          } else if (errorCode === "auth/invalid-api-key") {
            throw new Error("Firebase 설정 오류가 발생했습니다. 관리자에게 문의하세요.");
          }
          throw new Error(errorMessage);
        }
      },
      async signUp(email: string, password: string) {
        try {
          const trimmedEmail = email.trim();
          if (!trimmedEmail || !password) {
            throw new Error("이메일과 비밀번호를 입력해주세요.");
          }
          if (password.length < 6) {
            throw new Error("비밀번호는 최소 6자 이상이어야 합니다.");
          }
          const credential = await createUserWithEmailAndPassword(
            auth,
            trimmedEmail,
            password
          );
          await ensureUserDocument(credential.user);
        } catch (error: any) {
          console.error("회원가입 에러:", error);
          const errorCode = error?.code;
          const errorMessage = error?.message || "회원가입에 실패했습니다.";
          
          // Firebase Auth 에러 코드를 한국어로 변환
          if (errorCode === "auth/email-already-in-use") {
            throw new Error("이미 사용 중인 이메일입니다.");
          } else if (errorCode === "auth/invalid-email") {
            throw new Error("유효하지 않은 이메일 형식입니다.");
          } else if (errorCode === "auth/operation-not-allowed") {
            throw new Error("이메일/비밀번호 로그인이 활성화되지 않았습니다. Firebase 콘솔에서 확인해주세요.");
          } else if (errorCode === "auth/weak-password") {
            throw new Error("비밀번호가 너무 약합니다. 더 강한 비밀번호를 사용해주세요.");
          } else if (errorCode === "auth/network-request-failed") {
            throw new Error("네트워크 연결을 확인해주세요.");
          } else if (errorCode === "auth/invalid-api-key") {
            throw new Error("Firebase 설정 오류가 발생했습니다. 관리자에게 문의하세요.");
          }
          throw new Error(errorMessage);
        }
      },
      async signOutUser() {
        try {
          await signOut(auth);
        } catch (error: any) {
          console.error("로그아웃 에러:", error);
          throw error;
        }
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

