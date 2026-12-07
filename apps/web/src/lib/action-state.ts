export type ActionState = {
  ok: boolean;
  message: string;
  /** show an "Upgrade" link next to the message */
  upgrade?: boolean;
} | null;

export const fail = (message: string, upgrade = false): ActionState => ({ ok: false, message, upgrade });
export const success = (message: string): ActionState => ({ ok: true, message });
