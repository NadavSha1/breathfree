import React, { useState } from "react";
import { CravingAnalysis } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle } from "lucide-react";
import { CRAVING_FEELINGS, CRAVING_ACTIVITIES, SOCIAL_CONTEXTS, CRAVING_LOCATIONS } from "./constants";

export default function CravingLogModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    intensity: [5],
    did_smoke: false,
    cigarettes_count: 0,
    feeling: "",
    activity: "",
    social_context: "",
    location: "",
    notes: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.feeling) {
      newErrors.feeling = "Please select how you were feeling";
    }
    
    if (!formData.activity) {
      newErrors.activity = "Please select what you were doing";
    }
    
    if (formData.did_smoke && formData.cigarettes_count <= 0) {
      newErrors.cigarettes_count = "Please specify how many cigarettes";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const cravingData = {
        timestamp: new Date().toISOString(),
        intensity: formData.intensity[0],
        did_smoke: formData.did_smoke,
        cigarettes_count: formData.did_smoke ? formData.cigarettes_count : 0,
        feeling: formData.feeling,
        activity: formData.activity,
        social_context: formData.social_context || null,
        location: formData.location || null,
        notes: formData.notes || null
      };
      
      const newEntry = await CravingAnalysis.create(cravingData);
      
      // Show success feedback
      setIsSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onSave(newEntry);
      handleClose();
    } catch (error) {
      console.error('Error logging craving:', error);
      setErrors({ submit: 'Failed to save craving. Please try again.' });
    } finally {
      setIsLoading(false);
      setIsSuccess(false);
    }
  };

  const handleClose = () => {
    setFormData({
      intensity: [5],
      did_smoke: false,
      cigarettes_count: 0,
      feeling: "",
      activity: "",
      social_context: "",
      location: "",
      notes: ""
    });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isLoading) {
        handleClose();
      }
    }}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl text-center">Log Your Craving</DialogTitle>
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
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Craving Logged!</h3>
                <p className="text-sm text-gray-600 text-center">
                  {formData.did_smoke ? "Every observation helps you understand your patterns." : "Great job beating that craving! 🎉"}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 pb-4"
              >
                {/* Intensity */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Craving Intensity *</Label>
                  <div className="px-2">
                    <div className="text-center mb-2">
                      <span className="text-2xl font-bold text-blue-600">{formData.intensity[0]}</span>
                      <span className="text-sm text-gray-500 ml-1">/10</span>
                    </div>
                    <Slider
                      value={formData.intensity}
                      onValueChange={(value) => setFormData({...formData, intensity: value})}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Mild</span>
                      <span>Overwhelming</span>
                    </div>
                  </div>
                </div>

                {/* Did you smoke? */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Did you smoke? *</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant={!formData.did_smoke ? "default" : "outline"}
                      onClick={() => setFormData({...formData, did_smoke: false, cigarettes_count: 0})}
                      className={`h-12 ${!formData.did_smoke ? 'bg-green-600 hover:bg-green-700' : ''}`}
                    >
                      ✅ Beat It
                    </Button>
                    <Button
                      type="button"
                      variant={formData.did_smoke ? "default" : "outline"}
                      onClick={() => setFormData({...formData, did_smoke: true})}
                      className={`h-12 ${formData.did_smoke ? 'bg-red-600 hover:bg-red-700' : ''}`}
                    >
                      🚬 Smoked
                    </Button>
                  </div>
                </div>

                {/* Number of cigarettes (if smoked) */}
                {formData.did_smoke && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3"
                  >
                    <Label className="text-sm font-medium">How many cigarettes? *</Label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(num => (
                        <Button
                          key={num}
                          type="button"
                          variant={formData.cigarettes_count === num ? "default" : "outline"}
                          onClick={() => setFormData({...formData, cigarettes_count: num})}
                          className="flex-1 h-10"
                        >
                          {num}
                        </Button>
                      ))}
                    </div>
                    {errors.cigarettes_count && (
                      <p className="text-red-500 text-xs">{errors.cigarettes_count}</p>
                    )}
                  </motion.div>
                )}

                {/* Feeling */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">How were you feeling? *</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {CRAVING_FEELINGS.map((feeling) => (
                      <Button
                        key={feeling.value}
                        type="button"
                        variant={formData.feeling === feeling.value ? "default" : "outline"}
                        onClick={() => setFormData({...formData, feeling: feeling.value})}
                        className="h-12 text-xs flex flex-col gap-1"
                      >
                        <span className="text-base">{feeling.emoji}</span>
                        <span>{feeling.label}</span>
                      </Button>
                    ))}
                  </div>
                  {errors.feeling && (
                    <p className="text-red-500 text-xs">{errors.feeling}</p>
                  )}
                </div>

                {/* Activity */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">What were you doing? *</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {CRAVING_ACTIVITIES.map((activity) => (
                      <Button
                        key={activity.value}
                        type="button"
                        variant={formData.activity === activity.value ? "default" : "outline"}
                        onClick={() => setFormData({...formData, activity: activity.value})}
                        className="h-12 text-xs flex flex-col gap-1"
                      >
                        <span className="text-base">{activity.emoji}</span>
                        <span>{activity.label}</span>
                      </Button>
                    ))}
                  </div>
                  {errors.activity && (
                    <p className="text-red-500 text-xs">{errors.activity}</p>
                  )}
                </div>

                {/* Social Context */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Who were you with?</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {SOCIAL_CONTEXTS.map((context) => (
                      <Button
                        key={context.value}
                        type="button"
                        variant={formData.social_context === context.value ? "default" : "outline"}
                        onClick={() => setFormData({...formData, social_context: context.value})}
                        className="h-10 text-xs"
                      >
                        {context.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Where were you?</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {CRAVING_LOCATIONS.map((location) => (
                      <Button
                        key={location.value}
                        type="button"
                        variant={formData.location === location.value ? "default" : "outline"}
                        onClick={() => setFormData({...formData, location: location.value})}
                        className="h-10 text-xs"
                      >
                        {location.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Additional Notes</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Any additional details..."
                    rows={3}
                  />
                </div>

                {/* Error message */}
                {errors.submit && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <p className="text-red-600 text-sm">{errors.submit}</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Fixed footer buttons - always visible */}
        {!isSuccess && (
          <div className="flex gap-3 pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={handleClose} 
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={isLoading || !formData.feeling || !formData.activity} 
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Log Craving"
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}