import { useId, type FormEventHandler, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  /** Submits the form; the footer's button is its submit button. */
  onSubmit: FormEventHandler<HTMLFormElement>
  submitLabel: string
  submitIcon?: ReactNode
  isPending: boolean
  /** Disables submit without a pending state, e.g. until "CONFIRM" is typed. */
  submitDisabled?: boolean
  destructive?: boolean
  /** A refusal from the server, shown above the footer. */
  error?: string | null
  children: ReactNode
}

/**
 * A short form in a dialog: header, one scrolling body, Cancel + one main
 * action. Used by the account dialogs and the family ones.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  onSubmit,
  submitLabel,
  submitIcon,
  isPending,
  submitDisabled,
  destructive,
  error,
  children,
}: FormDialogProps) {
  const formId = useId()

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next)
      }}
    >
      <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-md">
        <DialogHeader className="gap-0.5 border-b px-6 py-5">
          <DialogTitle className="text-xl font-bold text-primary">
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form
          id={formId}
          className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-5"
          onSubmit={onSubmit}
          noValidate
        >
          {children}
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </form>
        <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-6 py-4">
          <DialogClose
            render={
              <Button variant="outline" disabled={isPending}>
                Cancel
              </Button>
            }
          />
          <Button
            type="submit"
            form={formId}
            variant={destructive ? "destructive" : "default"}
            disabled={isPending || submitDisabled}
          >
            {isPending ? <Spinner /> : submitIcon}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
