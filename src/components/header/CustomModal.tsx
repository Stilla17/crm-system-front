import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

const CustomModal = ({
  children,
  title,
  description,
  trigger,
  open,
  onOpenChange,
  widthClassName = "max-w-sm",
}: {
  /** Modal kengligi (Tailwind max-w-* klassi). */
  widthClassName?: string;
  trigger?: React.ReactElement;
  children: React.ReactNode;
  title: string;
  description: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger render={trigger} />}

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 min-h-dvh bg-[#101318]/35 backdrop-blur-[2px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] ${widthClassName} max-h-[calc(100dvh-32px)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#e1e4e9] bg-white p-5 text-[#101318] shadow-[0_24px_70px_-20px_rgba(16,19,24,0.35)] outline-none transition duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-base font-semibold">
                {title}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-[#687385]">
                {description}
              </Dialog.Description>
            </div>

            <Dialog.Close
              aria-label="Modalni yopish"
              className="flex size-8 items-center justify-center rounded-lg text-[#778294] transition hover:bg-[#f1f2f4] hover:text-[#101318] focus-visible:outline-2 focus-visible:outline-[#e8622a]"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default CustomModal;
