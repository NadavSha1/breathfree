import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CheckCircle, Lock, Share2 } from "lucide-react";
import { format, formatDistanceToNow } from 'date-fns';

export default function AwardDetailModal({ award, isOpen, onClose }) {
  if (!award) return null;

  const progressPercentage = award.target_value > 0 ? (award.current_progress / award.target_value) * 100 : 0;

  const handleShare = async () => {
    const shareText = `I unlocked the "${award.title}" achievement on my smoke-free journey with BreatheFree!`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Smoke-Free Achievement!',
          text: shareText,
          url: window.location.href, // Optional: link back to the app
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that don't support the Web Share API
      navigator.clipboard.writeText(shareText);
      alert('Achievement details copied to clipboard! You can now share it.');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center">
          <div className={`w-16 h-16 bg-gradient-to-br from-${award.badge_color}-400 to-${award.badge_color}-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
            {/* Note: Icon component would go here if we dynamically load them */}
            <span className="text-white text-2xl font-bold">{award.title.charAt(0)}</span>
          </div>
          <DialogTitle className="text-2xl font-bold">{award.title}</DialogTitle>
          <DialogDescription>{award.description}</DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {award.is_completed ? (
            <div className="flex flex-col items-center justify-center text-center bg-green-50 p-4 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
              <p className="font-semibold text-green-700">Completed!</p>
              {award.completed_date && (
                <p className="text-sm text-green-600">
                  Unlocked {formatDistanceToNow(new Date(award.completed_date), { addSuffix: true })}
                </p>
              )}
            </div>
          ) : (
            <div>
              <div className="flex justify-between mb-1 text-sm font-medium">
                <span className="text-gray-700">Progress</span>
                <span className="text-gray-500">{Math.round(award.current_progress)} / {award.target_value}</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          )}

          <div className="flex items-center justify-center space-x-2">
            <Badge variant="outline" className="capitalize">{award.category}</Badge>
            <Badge variant={award.is_completed ? "default" : "secondary"}>
              {award.is_completed ? "Unlocked" : "Locked"}
            </Badge>
          </div>
        </div>

        <DialogFooter className="sm:justify-center">
          <Button onClick={handleShare} disabled={!award.is_completed}>
            <Share2 className="w-4 h-4 mr-2" />
            Share Achievement
          </Button>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}