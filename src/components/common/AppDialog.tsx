import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

const dialogSizes = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
} as const

interface AppDialogProps {
  trigger: React.ReactElement
  title: string
  description?: string
  children: React.ReactNode
  showFooterCloseButton?: boolean
  showHeaderCloseButton?: boolean
  submitButtonText?: string
  submitButtonForm?: string
  submitButtonDisabled?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  size?: keyof typeof dialogSizes
}

export function AppDialog({
  trigger,
  title,
  description,
  submitButtonText,
  submitButtonForm,
  submitButtonDisabled = false,
  showFooterCloseButton = true,
  showHeaderCloseButton = true,
  children,
  open,
  onOpenChange,
  size = "sm",
}: AppDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent
        className={`p-0 py-5 text-primary ${dialogSizes[size]}`}
        showCloseButton={showHeaderCloseButton}
      >
        <DialogHeader className="border-b px-8 pb-5">
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-xs">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="flex flex-col gap-4 px-8">{children}</div>
        {showFooterCloseButton && (
          <DialogFooter className="border-t px-8">
            <DialogClose render={<Button variant="outline">Close</Button>} />

            {submitButtonText && (
              <Button
                type="submit"
                form={submitButtonForm}
                disabled={submitButtonDisabled}
              >
                {submitButtonText}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
