import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { SquarePen, ChevronDownIcon } from 'lucide-react'
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast, Toaster } from "sonner"
import { supabase } from "@/lib/supabaseClient"
import type { TCaseDB } from "../../Dashboard/tableComponents/caseDB.type"

type Props = {
  caseDetails: TCaseDB | null;
  onSuccess: () => void;
};

export default function editSLA({ caseDetails, onSuccess } : Props) {
    const [open, setOpen] = useState(false)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [date, setDate] = useState<Date | undefined>(undefined);

    const [time, setTime] = useState<string>(
        caseDetails?.SLA_due ? format(new Date(caseDetails.SLA_due), "HH:mm:ss") : "10:30:00"
    );

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const case_id = caseDetails?.case_id;
        if (!case_id) {
            toast.error("No case selected!");
            return;
        }

        const form = e.currentTarget;
        const formData = new FormData(form);

        const slaDate = (formData.get("sla_date") as string)?.trim();
        const slaTime = (formData.get("sla_time") as string)?.trim();

        if (!slaDate || !slaTime) {
            toast.error("Please select both date and time.");
            return;
        }

        const SLA_due = new Date(`${slaDate}T${slaTime}`);

        const { error } = await supabase
            .from("cases")
            .update({ SLA_due })
            .eq("case_id", case_id);

        if (error) {
            console.error("Error updating SLA_due:", error);
            toast.error("Failed to update SLA Due Date.");
        } else {
            toast.success("SLA Due Date updated successfully!");
            onSuccess();
        }

        form.reset();
        setDate(undefined);
        setOpen(false);
        setDialogOpen(false);
    };

    useEffect(() => {
        if (caseDetails?.SLA_due) {
            setDate(new Date(caseDetails.SLA_due));
        }
    }, [caseDetails]);

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Toaster richColors />

            <DialogTrigger>
                <SquarePen className="h-5 w-5 text-gray-400 cursor-pointer hover:text-[#1F427A] dark:hover:text-[#c4a8ff] transition-colors"/>
            </DialogTrigger>

            <DialogContent className="sm:max-w-sm max-h-[80vh] overflow-y-auto pr-2">
                <DialogHeader>
                    <DialogTitle>Update SLA Due Date</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <FieldGroup className="mx-auto max-w-xs flex-row">
                        <Field>
                            <FieldLabel>Date</FieldLabel>
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className="w-32 justify-between font-normal">
                                        {date ? format(date, "PPP") : "Select date"} <ChevronDownIcon />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        defaultMonth={date}
                                        captionLayout="dropdown"
                                        onSelect={(d) => setDate(d)}
                                    />
                                </PopoverContent>
                            </Popover>
                            <input type="hidden" name="sla_date" value={date ? format(date, "yyyy-MM-dd") : ""} />
                        </Field>
                        <Field className="w-32">
                            <FieldLabel>Time</FieldLabel>
                            <Input
                                type="time"
                                name="sla_time"
                                step="1"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                            />
                        </Field>
                    </FieldGroup>

                    <DialogFooter className="mt-5">
                        <Button type="submit" className="!bg-[#1F427A] !font-[montserrat] rounded text-white p-2">
                            Update
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
