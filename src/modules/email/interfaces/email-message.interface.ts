export interface EmailMessage {
    uid: number;
    from: string;
    subject: string;
    date: Date | null;
    textSnippet: string;
    isDraft: boolean;
}