export interface PasswordRule {
  text: string;
  ok: boolean;
}

export interface PasswordStrength {
  rules: PasswordRule[];
  /** 0–4: one point per satisfied rule, plus one for 12+ characters. */
  score: number;
}

/** Client-side hints only; the backend remains the source of truth for password policy. */
export function checkPassword(password: string): PasswordStrength {
  const rules: PasswordRule[] = [
    { text: '8+ characters', ok: password.length >= 8 },
    { text: 'A number', ok: /\d/.test(password) },
    { text: 'An uppercase letter', ok: /[A-Z]/.test(password) },
  ];
  const score = rules.filter((rule) => rule.ok).length + (password.length >= 12 ? 1 : 0);
  return { rules, score };
}
