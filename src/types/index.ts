export type DynamicSettings = {
  whatsappPhone: string; callPhone: string; email: string; location: string;
  mpesaPaybillOrTill: string; mpesaAccountName: string; mpesaInstructions: string;
  mpesaMethod: "Paybill" | "Till" | "Phone";
  instagramUrl: string; facebookUrl: string; tiktokUrl: string; youtubeUrl: string;
  heroTitle: string; heroSubtitle: string; heroImageUrl: string; nextWorkshopBadge: string;
  prepChecklist: string;
};
export type EventItem = { id: string; title: string; date: string; time: string; location: string; fee_type: "PAID" | "FREE"; amount: string; description: string; image_url: string; banner_url?: string; status: "OPEN" | "CLOSED"; prep_checklist?: string; };
export type RegistrationItem = { id: string; submitted_at: string; event_id: string; event_title: string; payer_name: string; payer_phone: string; attendee_name: string; contact_whatsapp: string; mpesa_code: string; status: "PENDING" | "VERIFIED"; verified_at?: string; };
export type PostItem = { id: string; published_at: string; category: "JOURNAL" | "PROJECT"; title: string; excerpt: string; content: string; image_url: string; };
export type FeedbackItem = { id: string; created_at: string; author_name: string; role: string; kind: "REVIEW" | "CONCERN"; message: string; status: "PENDING" | "PUBLISHED" | "RESOLVED"; contact?: string; reply?: string; replied_at?: string; reference_code?: string; client_ip?: string; };
export type EventUpdate = { id: string; eventId?: string; event_id?: string; createdAt?: string; created_at?: string; title?: string; message?: string; author?: string; };
export type EventAccessCode = { id: string; eventId: string; event_id?: string; code: string; label?: string; active: boolean; createdAt?: string; created_at?: string; };
export type GalleryItem = { id: string; created_at: string; caption: string; location: string; image_url: string; };