import React, { useState } from 'react';
import { CravingVictory } from "@/api/entities";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COPING_STRATEGIES_LIST } from './constants';

export default function LogVictoryModal({ isOpen, onClose, onSave, initialStrategy }) {
  const [intensity, setIntensity] = useState('Medium');
  const [strategyUsed, setStrategyUsed] = useState(initialStrategy || '');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await CravingVictory.create({
        timestamp: new Date().toISOString(),
        intensity,
        strategy_used: strategyUsed,
        notes,
      });
      onSave(); // This will trigger the success message and close the modal
    } catch (error) {
      console.error("Failed to log craving victory:", error);
      // Optionally show an error message to the user
    } finally {
      setIsSaving(false);
    }
  };

  // Reset form when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setIntensity('Medium');
      setStrategyUsed(initialStrategy || '');
      setNotes('');
    }
  }, [isOpen, initialStrategy]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Log a Craving You Beat!</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <Label htmlFor="intensity">Craving Intensity</Label>
            <Select value={intensity} onValueChange={setIntensity}>
              <SelectTrigger id="intensity" className="mt-2">
                <SelectValue placeholder="Select intensity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="strategy">Strategy Used (Optional)</Label>
            <Select value={strategyUsed} onValueChange={setStrategyUsed}>
              <SelectTrigger id="strategy" className="mt-2">
                <SelectValue placeholder="Select a strategy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>None / Other</SelectItem>
                {COPING_STRATEGIES_LIST.map(strategy => (
                  <SelectItem key={strategy.id} value={strategy.id}>{strategy.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What was on your mind? What helped?"
              className="mt-2"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Log Victory'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}