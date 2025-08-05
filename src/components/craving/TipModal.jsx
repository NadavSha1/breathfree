import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, Play, Clock } from "lucide-react";

const TIP_CONTENT = {
  "Deep Breathing": {
    icon: "🌬️",
    description: "The 4-7-8 breathing technique helps calm your nervous system and reduce cravings.",
    steps: [
      "Sit comfortably and close your eyes",
      "Inhale through your nose for 4 counts",
      "Hold your breath for 7 counts", 
      "Exhale through your mouth for 8 counts",
      "Repeat 3-4 times"
    ],
    tips: [
      "Focus on the counting to distract from cravings",
      "Practice regularly to build the habit",
      "Try this anywhere - at work, in the car, at home"
    ],
    resources: [
      { name: "Guided 4-7-8 Breathing", url: "https://www.youtube.com/watch?v=YRPh_GaiL8s", type: "video" },
      { name: "Breathing Exercise App", url: "https://breathe.app", type: "app" }
    ]
  },
  "Quick Meditation": {
    icon: "🧘",
    description: "Brief mindfulness exercises to center yourself and let cravings pass.",
    steps: [
      "Find a quiet spot and sit comfortably",
      "Close your eyes and focus on your breath",
      "Notice the craving without judgment",
      "Observe how it changes and fades",
      "Return focus to your breath when mind wanders"
    ],
    tips: [
      "Cravings are temporary - they will pass",
      "Don't fight the feeling, just observe it",
      "Even 2-3 minutes can be effective"
    ],
    resources: [
      { name: "Headspace: Dealing with Cravings", url: "https://www.headspace.com/meditation/cravings", type: "app" },
      { name: "5-Minute Mindfulness", url: "https://www.youtube.com/watch?v=inpok4MKVLM", type: "video" }
    ]
  },
  "Drink Water": {
    icon: "💧",
    description: "Hydration helps flush toxins and can satisfy the oral fixation aspect of smoking.",
    steps: [
      "Get a large glass of cold water",
      "Drink slowly, focusing on the sensation",
      "Hold the glass like you would a cigarette",
      "Take deep breaths between sips",
      "Finish the entire glass"
    ],
    tips: [
      "Keep water bottles handy everywhere",
      "Add lemon or mint for variety",
      "Ice water can provide extra sensory distraction"
    ],
    resources: [
      { name: "Hydration Tracking App", url: "https://www.waterllama.com", type: "app" },
      { name: "Benefits of Water for Quitting", url: "https://www.quit.com/how-water-helps-you-quit-smoking", type: "article" }
    ]
  },
  "Take a Walk": {
    icon: "🚶",
    description: "Physical movement changes your environment and releases endorphins naturally.",
    steps: [
      "Step outside or move to a different room",
      "Walk at a comfortable pace",
      "Focus on your surroundings",
      "Take deep breaths of fresh air",
      "Walk for at least 5-10 minutes"
    ],
    tips: [
      "Even walking indoors helps break the pattern",
      "Try different routes to keep it interesting",
      "Listen to music or a podcast while walking"
    ],
    resources: [
      { name: "Step Counter App", url: "https://play.google.com/store/apps/details?id=pedometer.steptracker.calorieburner.stepcounter", type: "app" },
      { name: "Walking for Mental Health", url: "https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/walking-for-mental-health/", type: "article" }
    ]
  },
  "Listen to Music": {
    icon: "🎵",
    description: "Music can shift your mood and provide a healthy distraction from cravings.",
    steps: [
      "Choose calming or uplifting music",
      "Put on headphones for full immersion",
      "Focus on the lyrics or melody",
      "Let the music wash over you",
      "Dance or move if you feel like it"
    ],
    tips: [
      "Create a 'quit smoking' playlist",
      "Try different genres - classical, nature sounds, upbeat pop",
      "Sing along to engage your breathing differently"
    ],
    resources: [
      { name: "Spotify Quit Smoking Playlists", url: "https://open.spotify.com/search/quit%20smoking", type: "music" },
      { name: "Calming Music for Anxiety", url: "https://www.youtube.com/watch?v=1ZYbU82GVz4", type: "video" }
    ]
  },
  "Call Someone": {
    icon: "📞",
    description: "Social support is powerful. Talking to someone can provide encouragement and distraction.",
    steps: [
      "Choose someone supportive from your contacts",
      "Call, text, or video chat",
      "Share what you're going through",
      "Ask for encouragement",
      "Focus on the conversation"
    ],
    tips: [
      "Have a few supportive people identified in advance",
      "Join online quit-smoking communities",
      "Don't be afraid to ask for help"
    ],
    resources: [
      { name: "Quitline: 1-800-QUIT-NOW", url: "tel:1-800-784-8669", type: "phone" },
      { name: "Reddit Quit Smoking Community", url: "https://www.reddit.com/r/stopsmoking/", type: "community" }
    ]
  },
  "Healthy Snack": {
    icon: "🍎",
    description: "Keep your mouth and hands busy with healthy alternatives to cigarettes.",
    steps: [
      "Choose crunchy foods like carrots, celery, or nuts",
      "Eat slowly and mindfully",
      "Focus on the texture and flavor",
      "Chew sugar-free gum or toothpicks",
      "Keep healthy snacks easily accessible"
    ],
    tips: [
      "Avoid high-calorie snacks that might cause weight gain",
      "Pre-cut vegetables and store in the fridge",
      "Try sunflower seeds in the shell for longer distraction"
    ],
    resources: [
      { name: "Healthy Snack Ideas", url: "https://www.healthline.com/nutrition/29-healthy-snacks-for-weight-loss", type: "article" },
      { name: "Sugar-free Gum Benefits", url: "https://www.ada.org/en/member-center/oral-health-topics/diet-and-oral-health", type: "article" }
    ]
  },
  "Fun Activity": {
    icon: "🎮",
    description: "Engaging your mind with games, puzzles, or hobbies provides healthy distraction.",
    steps: [
      "Choose an activity you enjoy",
      "Set a timer for 10-20 minutes",
      "Focus completely on the activity",
      "Challenge yourself appropriately",
      "Celebrate small wins"
    ],
    tips: [
      "Keep a few options ready: puzzle books, mobile games, art supplies",
      "Try new hobbies to replace smoking time",
      "Social games can provide extra support"
    ],
    resources: [
      { name: "Brain Training Games", url: "https://www.lumosity.com", type: "app" },
      { name: "Adult Coloring Apps", url: "https://play.google.com/store/apps/details?id=com.colorfit.coloring", type: "app" }
    ]
  }
};

export default function TipModal({ isOpen, onClose, tipName }) {
  const content = TIP_CONTENT[tipName];
  
  if (!content) return null;

  const openResource = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <span className="text-2xl">{content.icon}</span>
            {tipName}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <p className="text-gray-700 leading-relaxed">{content.description}</p>
          
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Play className="w-4 h-4" />
                How to do it:
              </h3>
              <ol className="space-y-2">
                {content.steps.map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{step}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">💡 Pro Tips:</h3>
              <ul className="space-y-2">
                {content.tips.map((tip, index) => (
                  <li key={index} className="flex gap-2 text-gray-700">
                    <span className="text-blue-500">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {content.resources && content.resources.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  Helpful Resources:
                </h3>
                <div className="space-y-2">
                  {content.resources.map((resource, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      onClick={() => openResource(resource.url)}
                      className="w-full justify-start text-left hover:bg-gray-50"
                    >
                      <span className="mr-2">
                        {resource.type === 'video' && '📹'}
                        {resource.type === 'app' && '📱'}
                        {resource.type === 'article' && '📄'}
                        {resource.type === 'music' && '🎵'}
                        {resource.type === 'phone' && '📞'}
                        {resource.type === 'community' && '👥'}
                      </span>
                      {resource.name}
                      <ExternalLink className="w-4 h-4 ml-auto" />
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="pt-4 border-t">
            <Button onClick={onClose} className="w-full">
              Got it, thanks!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}