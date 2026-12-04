'use client';

import { Bot, Send } from 'lucide-react';
import styles from './ChatGlowInput.module.css';

interface ChatGlowInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
}

export function ChatGlowInput({
  value,
  onChange,
  onSubmit,
  placeholder = 'Ask anything about government exams...',
  disabled = false,
}: ChatGlowInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) onSubmit();
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.main}>
        <div className={styles.white} aria-hidden />
        <div className={styles.border} aria-hidden />
        <div className={styles.darkBorderBg} aria-hidden />
        <div className={styles.glow} aria-hidden />
        <span className={styles.searchIcon} aria-hidden>
          <Bot className="h-5 w-5" />
        </span>
        <input
          type="text"
          className={styles.chatInput}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Message to AI tutor"
        />
        <div className={styles.inputMask} aria-hidden />
        <div className={styles.pinkMask} aria-hidden />
        <div className={styles.filterBorder} aria-hidden />
        <button
          type="button"
          className={styles.sendBtn}
          onClick={onSubmit}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
