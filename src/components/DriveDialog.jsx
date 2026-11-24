import { useLayoutEffect, useRef } from "react";

export default function DriveDialog({ children, onClose, describedBy }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="m-auto max-h-[90dvh] w-[min(calc(100%-2rem),28rem)] overflow-y-auto rounded-md border border-[#ccc9b6] border-t-[5px] border-t-[#a28b53] bg-[#faf8f0] p-[clamp(22px,4vw,32px)] text-[#20392e] shadow-[0_24px_70px_#10251e45] backdrop:bg-[#13271fc2] backdrop:backdrop-blur-xs"
      aria-labelledby="drive-dialog-title"
      aria-describedby={describedBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          onClose();
      }}
    >
      {children}
    </dialog>
  );
}
