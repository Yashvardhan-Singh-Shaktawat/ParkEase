import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from '@phosphor-icons/react';

export function Modal({ open, onOpenChange, title, description, children, maxWidth = 'max-w-lg' }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-moss/65" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[calc(100vw-32px)] ${maxWidth} -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-moss bg-paper p-6 shadow-hard focus:outline-none`}
        >
          <div className="flex items-start justify-between gap-4 border-b-2 border-moss pb-4">
            <div>
              <Dialog.Title className="font-display text-2xl font-bold text-moss">
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description className="mt-1 text-sm text-moss/80">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Close modal"
              className="rounded-sm border-2 border-moss bg-vanilla p-1.5 text-moss hover:bg-jonquil"
            >
              <X size={18} weight="bold" />
            </Dialog.Close>
          </div>
          <div className="mt-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

