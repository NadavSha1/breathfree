
import React, { useState } from "react";
import { SmokingEntry } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Zap, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LOCATIONS, TRIGGERS } from "@/components/utils/appData";

export default function LogCigaretteForm({ isOpen, onClose, onSave, onError, mode = 'detailed' }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    timestamp: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    location: "",
    trigger: ""
  });

  const handleInputChange = (field, value) => {
    if (field === 'timestamp') {
      const selectedTime = new Date(value);
      const now = new Date();
      if (selectedTime > now) {
        return;
      }
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const selectedTime = new Date(formData.timestamp);
    const now = new Date();
    if (selectedTime > now) {
      alert('Cannot log entries in the future. Please select a past or current time.');
      return;
    }

    setIsLoading(true);
    try {
      const dataToSave = {
        timestamp: new Date(formData.timestamp).toISOString(),
        location: formData.location || null,
        trigger: formData.trigger || null,
        quick_log: false,
      };
      
      const newEntry = await SmokingEntry.create(dataToSave);
      
      // Show success state with better feedback
      setIsSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onSave(newEntry);
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error logging cigarette:', error);
      if (onError) {
        onError(error);
        onClose();
        resetForm();
      } else {
        alert('Failed to log entry. Please try again.');
      }
    } finally {
      setIsLoading(false);
      setIsSuccess(false);
    }
  };

  const resetForm = () => {
    setFormData({
      timestamp: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      location: "",
      trigger: ""
    });
  }

  const maxDateTime = format(new Date(), "yyyy-MM-dd'T'HH:mm");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open && !isLoading) {
            onClose();
            resetForm();
        }
    }}>
      <DialogContent className="max-w-md flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-xl text-center">Log Entry</DialogTitle>
          <DialogDescription className="text-center">
            Add details to help identify patterns.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-12"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Entry Logged!</h3>
                <p className="text-sm text-gray-600 text-center">Your cigarette has been recorded for tracking.</p>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 pt-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="timestamp" className="text-sm font-medium">When did you smoke?</Label>
                  <Input
                    id="timestamp"
                    type="datetime-local"
                    value={formData.timestamp}
                    max={maxDateTime}
                    onChange={(e) => handleInputChange('timestamp', e.target.value)}
                    className="text-sm focus:ring-2 focus:ring-blue-500 transition-all"
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Where were you?
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {LOCATIONS.map((loc) => {
                      const LocationIcon = loc.icon;
                      const isSelected = formData.location === loc.value;
                      return (
                        <Button 
                          key={loc.value} 
                          variant={isSelected ? "default" : "outline"} 
                          onClick={() => handleInputChange('location', loc.value)}
                          className={`h-12 flex flex-col items-center gap-1 text-xs transition-all duration-200 ${
                            isSelected 
                              ? 'bg-blue-600 hover:bg-blue-700 scale-105 shadow-md' 
                              : 'hover:bg-blue-50 hover:border-blue-300 active:scale-95'
                          }`}
                          disabled={isLoading}
                          aria-label={`Location: ${loc.label} cigarette`}
                          style={{ minHeight: '48px', minWidth: '48px' }} // Ensure 44px+ touch target
                        >
                          <LocationIcon className="w-4 h-4" />
                          <span>{loc.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4" /> What triggered it?
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {TRIGGERS.map((trig) => {
                      const TriggerIcon = trig.icon;
                      const isSelected = formData.trigger === trig.value;
                      return (
                        <Button 
                          key={trig.value} 
                          variant={isSelected ? "default" : "outline"} 
                          onClick={() => handleInputChange('trigger', trig.value)}
                          className={`h-12 flex flex-col items-center gap-1 text-xs transition-all duration-200 ${
                            isSelected 
                              ? 'bg-blue-600 hover:bg-blue-700 scale-105 shadow-md' 
                              : 'hover:bg-blue-50 hover:border-blue-300 active:scale-95'
                          }`}
                          disabled={isLoading}
                          aria-label={`Trigger: ${trig.label} cigarette`}
                          style={{ minHeight: '48px', minWidth: '48px' }} // Ensure 44px+ touch target
                        >
                          <TriggerIcon className="w-4 h-4" />
                          <span>{trig.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!isSuccess && (
            <div className="flex gap-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={onClose} 
                  className="flex-1 hover:bg-gray-50 transition-colors" 
                  disabled={isLoading}
                  style={{ minHeight: '44px' }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={isLoading} 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 transition-all duration-200 disabled:opacity-50"
                  style={{ minHeight: '44px' }}
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    "Save Entry"
                  )}
                </Button>
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
