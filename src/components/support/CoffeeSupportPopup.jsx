import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, Coffee } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CoffeeSupportPopup({ 
  isOpen, 
  onBuyMeCoffee, 
  onMaybeLater, 
  onNeverAsk 
}) {

  const handlePrimaryClick = () => {
    onBuyMeCoffee();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        onMaybeLater();
      }
    }}>
      <DialogContent className="max-w-sm border-0 shadow-2xl bg-white/95 backdrop-blur-lg">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            Support BreatheFree
          </DialogTitle>
        </DialogHeader>
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-6 text-center"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Coffee className="w-10 h-10 text-orange-600" />
          </div>
          
          <p className="text-gray-700 mb-6 leading-relaxed text-sm">
            If BreatheFree helps you on your journey, consider buying us a coffee. Your support keeps it free for everyone and helps others quit smoking too.
          </p>
          
          <div className="space-y-3">
            <Button 
              onClick={handlePrimaryClick}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-semibold rounded-xl h-12 shadow-lg"
              size="lg"
            >
              <Coffee className="w-4 h-4 mr-2" />
              Buy Me a Coffee
            </Button>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={onMaybeLater}
                className="flex-1 rounded-xl h-10 border-gray-200 hover:bg-gray-50"
              >
                Remind Me Later
              </Button>
              <Button 
                variant="ghost" 
                onClick={onNeverAsk}
                className="flex-1 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl h-10"
              >
                Don't Show Again
              </Button>
            </div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}