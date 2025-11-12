import { Post } from "@types";

const now = new Date();

export const seedPosts: Post[] = [
  {
    id: "dummy-chat-1",
    title: "오늘 점심 뭐 드셨나요?",
    content: "수다커뮤니티에 어울리는 가벼운 주제! 추천 메뉴도 알려주세요.",
    imageUrl: null,
    category: "chat",
    authorId: "dummy",
    authorEmail: null,
    createdAt: now,
    commentCount: 12,
  },
  {
    id: "dummy-chat-2",
    title: "주말에 볼 만한 영화 추천해주세요",
    content: "코미디/스릴러 다 좋아요. 스포는 금지!",
    imageUrl: null,
    category: "chat",
    authorId: "dummy",
    authorEmail: null,
    createdAt: now,
    commentCount: 5,
  },
  {
    id: "dummy-company-1",
    title: "이번 분기 OKR 어떻게 설정하고 계신가요?",
    content: "팀별 노하우 공유해요.",
    imageUrl: null,
    category: "company",
    authorId: "dummy",
    authorEmail: null,
    createdAt: now,
    commentCount: 7,
  },
  {
    id: "dummy-company-2",
    title: "재택/하이브리드 근무 꿀팁",
    content: "집중력 관리, 협업 팁 환영!",
    imageUrl: null,
    category: "company",
    authorId: "dummy",
    authorEmail: null,
    createdAt: now,
    commentCount: 3,
  },
];


