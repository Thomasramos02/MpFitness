"use client";
import {
  Dialog,
  DialogDescription,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import React from "react";

type ModalBaseProps = {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
  maxHeight?: string;
  contentClassName?: string;
  preventClose?: boolean;
  loading?: boolean;
};

export function ModalBase({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-2xl",
  maxHeight = "max-h-[90vh]",
  contentClassName = "p-4",
  preventClose = false,
  loading,
}: ModalBaseProps) {
  const descriptionId = React.useId();

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !preventClose && !loading) {
          onClose();
        }
      }}
    >
      <DialogContent
        aria-describedby={description ? descriptionId : undefined}
        className={`w-[calc(100vw-1rem)] ${maxWidth} ${maxHeight} flex flex-col p-0`}
      >
        {title && (
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
            {description && (
              <DialogDescription id={descriptionId} className="mt-1 text-sm text-gray-500">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
        )}

        <div className={`flex-1 overflow-y-auto ${contentClassName}`}>
          {children}
        </div>

        {footer && (
          <div className="border-t px-6 py-4 flex justify-end gap-3">
            {footer}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
