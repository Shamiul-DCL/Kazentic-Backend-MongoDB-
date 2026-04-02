export const EMAIL_FOLDER_MAP = {
    inbox: "INBOX",
    sent: "[Gmail]/Sent Mail",
    spam: "[Gmail]/Spam",
    trash: "[Gmail]/Trash",
    drafts: "[Gmail]/Drafts",
    all: "[Gmail]/All Mail",
    starred: "[Gmail]/Starred",
} as const;

export type EmailFolderKey = keyof typeof EMAIL_FOLDER_MAP;
export type ImapFolderName = (typeof EMAIL_FOLDER_MAP)[EmailFolderKey];