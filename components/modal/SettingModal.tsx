"use client";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/hooks/useSettings";
import ThemePicker from "@/components/ThemePicker";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SettingModal = () => {
  const { isOpen, onClose } = useSettings();
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader className="border-b pb-3">
          <DialogTitle className="font-medium">Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-col gap-y-1">
            <Label>Appearance</Label>
            <span className="text-sm text-muted-foreground">
              Choose how MindCanvas looks on this device.
            </span>
          </div>
          <ThemePicker />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingModal;
