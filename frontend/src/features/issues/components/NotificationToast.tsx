import React from "react";

type ToastVariant = "error" | "success" | "info";

interface NotificationToastProps {
  message: string;
  title?: string;
  durationMs?: number;
  variant?: ToastVariant;
  onClose: () => void;
}

const variantStyles: Record<
  ToastVariant,
  {
    icon: string;
    iconClass: string;
    borderClass: string;
    progressClass: string;
    progressTrackClass: string;
  }
> = {
  error: {
    icon: "error",
    iconClass: "text-error",
    borderClass: "border-error/15",
    progressClass: "bg-error",
    progressTrackClass: "bg-error/10",
  },
  success: {
    icon: "check_circle",
    iconClass: "text-green-600",
    borderClass: "border-green-600/15",
    progressClass: "bg-green-600",
    progressTrackClass: "bg-green-600/10",
  },
  info: {
    icon: "info",
    iconClass: "text-primary",
    borderClass: "border-primary/15",
    progressClass: "bg-primary",
    progressTrackClass: "bg-primary/10",
  },
};

export const NotificationToast: React.FC<NotificationToastProps> = ({
  message,
  title = "Thông báo",
  durationMs = 3200,
  variant = "error",
  onClose,
}) => {
  const styles = variantStyles[variant];

  return (
    <div className="fixed top-4 right-4 z-[80] w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border bg-white shadow-lg">
      <div className={`px-4 py-3 ${styles.borderClass}`}>
        <div className="flex items-start gap-3">
          <span
            className={`material-symbols-outlined text-[20px] shrink-0 ${styles.iconClass}`}
          >
            {styles.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-on-surface">{title}</p>
            <p className="mt-0.5 text-sm text-on-surface-variant">{message}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-on-surface-variant hover:text-on-surface text-lg leading-none cursor-pointer"
            aria-label="Đóng thông báo"
          >
            &times;
          </button>
        </div>
      </div>
      <div className={`h-1 w-full ${styles.progressTrackClass}`}>
        <div
          className={`h-full ${styles.progressClass}`}
          style={{
            width: "100%",
            animation: `notification-countdown ${durationMs}ms linear forwards`,
          }}
        />
      </div>
      <style>{`
        @keyframes notification-countdown {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};
