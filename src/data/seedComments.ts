import { Comment } from "@types";

const now = new Date();

export const seedCommentsByPostId: Record<string, Comment[]> = {
  "dummy-chat-1": [
    {
      id: "c1",
      authorId: "dummy",
      authorEmail: "guest1@example.com",
      content: "저는 비빔밥 먹었어요! 👍",
      createdAt: now,
    },
    {
      id: "c2",
      authorId: "dummy",
      authorEmail: "guest2@example.com",
      content: "따뜻한 국밥 추천합니다.",
      createdAt: now,
    },
  ],
  "dummy-chat-2": [
    {
      id: "c3",
      authorId: "dummy",
      authorEmail: "moviefan@example.com",
      content: "요즘 '인터스텔라' 다시 봐도 재밌어요!",
      createdAt: now,
    },
  ],
  "dummy-company-1": [
    {
      id: "c4",
      authorId: "dummy",
      authorEmail: "okr-master@example.com",
      content: "팀별 3개, 개인별 2개로 간단히 가고 있어요.",
      createdAt: now,
    },
  ],
  "dummy-company-2": [
    {
      id: "c5",
      authorId: "dummy",
      authorEmail: "remotepro@example.com",
      content: "노이즈 캔슬링 헤드셋 강추합니다.",
      createdAt: now,
    },
    {
      id: "c6",
      authorId: "dummy",
      authorEmail: "focus@example.com",
      content: "뽀모도로 타이머로 집중시간을 쪼개서 관리해요.",
      createdAt: now,
    },
  ],
};


