import { useState } from "react"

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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Spinner } from "@/components/ui/spinner"
import type { EthnicityGroup } from "@/features/profile/constants/about-you"

interface ChoiceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  groups: EthnicityGroup[]
  selected: string | null
  onSave: (value: string) => void
  isPending: boolean
}

/**
 * Pick one answer from a list (ethnicity, gender), then Update, as v2's
 * select sheets. Opens on the saved answer each time.
 */
export function ChoiceDialog({
  open,
  onOpenChange,
  ...props
}: ChoiceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-md">
        {open && <ChoiceBody {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function ChoiceBody({
  title,
  description,
  groups,
  selected,
  onSave,
  isPending,
}: Omit<ChoiceDialogProps, "open" | "onOpenChange">) {
  const [value, setValue] = useState(selected ?? "")

  return (
    <>
      <DialogHeader className="gap-0.5 border-b px-6 py-5">
        <DialogTitle className="text-xl font-bold text-primary">
          {title}
        </DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <RadioGroup
        value={value}
        onValueChange={(next) => setValue(String(next))}
        aria-label={title}
        className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-5"
      >
        {groups.map((group, index) => (
          <div
            key={group.title ?? index}
            role="group"
            aria-label={group.title}
            className="flex flex-col gap-2"
          >
            {group.title && (
              <p className="text-sm font-semibold tracking-wide text-primary/70 uppercase">
                {group.title}
              </p>
            )}
            {group.options.map((option) => (
              <label
                key={option.value}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-brand-outline px-4 py-2 transition-colors hover:bg-brand-surface has-data-checked:border-primary/40 has-data-checked:bg-brand-surface"
              >
                <RadioGroupItem value={option.value} disabled={isPending} />
                <span className="text-primary">{option.label}</span>
              </label>
            ))}
          </div>
        ))}
      </RadioGroup>

      <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-6 py-4">
        <DialogClose
          render={
            <Button variant="outline" disabled={isPending}>
              Cancel
            </Button>
          }
        />
        <Button
          disabled={!value || value === selected || isPending}
          onClick={() => onSave(value)}
        >
          {isPending && <Spinner />}
          Update
        </Button>
      </DialogFooter>
    </>
  )
}
