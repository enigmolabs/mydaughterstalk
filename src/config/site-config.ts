import type { DynamicSettings, EventItem, PostItem, GalleryItem, FeedbackItem } from "../types";

export const colors = { canvas: "#FAF7F2", cream: "#F4EDE5", card: "#FFFFFF", sand: "#E8DFD5", plum: "#9E4770", plumDark: "#87395F", terracotta: "#D97757", terracottaText: "#B85F42", terracottaSoft: "#F8E7E0", terracottaCream: "#F8EEE8", ink: "#2D3A3A", muted: "#5C6B6B" };

export const enigmo = { url: "https://www.enigmolabs.co.ke" };

export const defaultSettings: DynamicSettings = {
  whatsappPhone: "+254700000000", callPhone: "+254700000000", email: "hello@mydaughterstalk.co.ke", location: "Nairobi, Kenya",
  mpesaPaybillOrTill: "", mpesaAccountName: "", mpesaInstructions: "", mpesaMethod: "Paybill", instagramUrl: "", facebookUrl: "", tiktokUrl: "", youtubeUrl: "",
  heroTitle: "My Daughter's Talk", heroSubtitle: "Empowering young women through mentorship.", heroImageUrl: "", nextWorkshopBadge: "24 August • Limited seats",
  prepChecklist: "A notebook and pen for session notes\nProof of M-Pesa payment (if your registration is not yet verified)\nArrive 15 minutes before the session starts\nBring your daughter or a mentee",
};

export const fallbackEvents: EventItem[] = [
  { id: "1", title: "Brave Voice, Bright Future", date: "24 AUG", time: "10:00 AM", location: "Nairobi", fee_type: "PAID", amount: "1500", description: "A workshop on confident communication.", image_url: "", status: "OPEN" },
  { id: "2", title: "The Mother–Daughter Table", date: "07 SEP", time: "2:00 PM", location: "Nairobi", fee_type: "FREE", amount: "0", description: "Open dialogue seminar.", image_url: "", status: "OPEN" },
  { id: "3", title: "Grounded & Growing", date: "21 SEP", time: "9:00 AM", location: "Nairobi", fee_type: "PAID", amount: "1500", description: "Growth initiative workshop.", image_url: "", status: "OPEN" },
];

export const fallbackPosts: PostItem[] = [
  { id: "p1", published_at: "2024-01-01", category: "PROJECT", title: "The Dream Map Sessions", excerpt: "72 young women turned their hopes into thoughtful, practical action plans.", content: "", image_url: "" },
  { id: "p2", published_at: "2024-01-02", category: "JOURNAL", title: "You do not have to become smaller to belong.", excerpt: "", content: "Full note.", image_url: "" },
];

export const fallbackGallery: GalleryItem[] = [];

export const fallbackFeedback: FeedbackItem[] = [
  { id: "f1", created_at: "2024-01-01", author_name: "A Parent", role: "Parent / Guardian", kind: "REVIEW", message: "A workshop helped my daughter open up and speak with confidence.", status: "PUBLISHED", reference_code: "MDT-ABCD" },
  { id: "f2", created_at: "2024-01-02", author_name: "Young Woman", role: "Young Woman / Mentee", kind: "REVIEW", message: "I gained courage and a sense of belonging.", status: "PUBLISHED", reference_code: "MDT-EFGH" },
];