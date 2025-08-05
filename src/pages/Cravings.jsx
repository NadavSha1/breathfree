import React, { useState, useEffect } from "react";
import { CravingAnalysis as CravingAnalysisEntity } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Brain, RefreshCw, Wind, Droplet, Music, Phone, Gamepad, Apple, Coffee, Footprints, Plus, TrendingUp, Target, CheckCircle, X, ArrowRight, Flame } from "lucide-react";
import { format } from "date-fns";
import { useUser } from "../components/context/UserContext";
import CravingLogModal from "../components/craving/CravingLogModal";
import TipModal from "../components/craving/TipModal";
import { MOTIVATIONAL_QUOTES } from "../components/utils/motivationalQuotes";

const TIPS = [
    { name: "Deep Breathing", time: "2-3 min", description: "4-7-8 breathing technique", icon: Wind, color: "bg-blue-100", iconColor: "text-blue-600" },
    { name: "Quick Meditation", time: "3-5 min", description: "Mindfulness exercises", icon: Brain, color: "bg-purple-100", iconColor: "text-purple-600" },
    { name: "Drink Water", time: "30 sec", description: "Hydrate and refresh", icon: Droplet, color: "bg-cyan-100", iconColor: "text-cyan-600" },
    { name: "Take a Walk", time: "5-10 min", description: "Get moving outdoors", icon: Footprints, color: "bg-green-100", iconColor: "text-green-600" },
    { name: "Listen to Music", time: "3-5 min", description: "Calm or energizing tunes", icon: Music, color: "bg-pink-100", iconColor: "text-pink-600" },
    { name: "Call Someone", time: "5-15 min", description: "Reach out for support", icon: Phone, color: "bg-orange-100", iconColor: "text-orange-600" },
    { name: "Healthy Snack", time: "2-3 min", description: "Nuts, fruits, or gum", icon: Apple, color: "bg-red-100", iconColor: "text-red-600" },
    { name: "Fun Activity", time: "10-20 min", description: "Games, puzzles, reading", icon: Gamepad, color: "bg-indigo-100", iconColor: "text-indigo-600" },
];

const FEELING_ICONS = {
    anxious: "😰", stressed: "😤", bored: "😐", angry: "😠", sad: "😢",
    lonely: "😔", happy: "😊", relaxed: "😌", excited: "🤩", annoyed: "😒",
    depressed: "😞", other: "🤔"
};

const ACTIVITY_ICONS = {
    working: "💼", drinking_coffee: "☕", eating: "🍽️", relaxing: "🛋️",
    watching_tv: "📺", driving: "🚗", walking: "🚶", thinking: "🤔",
    drinking_alcohol: "🍺", on_phone: "📱", drinking_tea: "🍵", after_intimacy: "💕", other: "📝"
};

export default function CravingsPage() {
    const { user, isOfflineMode } = useUser();
    const [cravings, setCravings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [timeFilter, setTimeFilter] = useState('7d');
    const [isLoggingCraving, setIsLoggingCraving] = useState(false);
    const [quoteIndex, setQuoteIndex] = useState(0);
    const [isQuoteAnimating, setIsQuoteAnimating] = useState(false);
    const [selectedTip, setSelectedTip] = useState(null);

    useEffect(() => {
        const interval = setInterval(() => {
            handleQuoteRotation();
        }, 20000);
        return () => clearInterval(interval);
    }, [quoteIndex]);

    const handleQuoteRotation = () => {
        setIsQuoteAnimating(true);
        setTimeout(() => {
            setQuoteIndex(prev => (prev + 1) % MOTIVATIONAL_QUOTES.length);
            setIsQuoteAnimating(false);
        }, 300);
    };

    const handleManualRotate = () => {
        handleQuoteRotation();
    };

    useEffect(() => {
        if (user) {
            loadCravings();
        }
    }, [user, timeFilter]);

    const loadCravings = async () => {
        setLoading(true);
        setError(null);
        try {
            if (isOfflineMode) {
                const mockCravings = [
                    { id: '1', timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), intensity: 7, did_smoke: false, feeling: 'anxious', activity: 'working', social_context: 'alone', location: 'work' },
                    { id: '2', timestamp: new Date(Date.now() - 25 * 3600 * 1000).toISOString(), intensity: 5, did_smoke: true, cigarettes_count: 2, feeling: 'bored', activity: 'relaxing', social_context: 'with_friends', location: 'home' }
                ];
                setCravings(mockCravings);
            } else {
                const allCravings = await CravingAnalysisEntity.filter({}, '-timestamp');
                let filteredCravings = allCravings;
                if (timeFilter !== 'all') {
                    const now = new Date();
                    const daysBack = timeFilter === '7d' ? 7 : timeFilter === '30d' ? 30 : 90;
                    const cutoff = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
                    filteredCravings = allCravings.filter(c => new Date(c.timestamp) >= cutoff);
                }
                setCravings(filteredCravings);
            }
        } catch (err) {
            console.error("Failed to load cravings:", err);
            setError("Failed to load craving data");
            setCravings([]);
        } finally {
            setLoading(false);
        }
    };

    const analytics = React.useMemo(() => {
        if (cravings.length === 0) return null;
        const totalCravings = cravings.length;
        const resistedCravings = cravings.filter(c => !c.did_smoke).length;
        const resistanceRate = totalCravings > 0 ? (resistedCravings / totalCravings) * 100 : 0;
        const avgIntensity = totalCravings > 0 ? cravings.reduce((sum, c) => sum + c.intensity, 0) / totalCravings : 0;

        const getTopTriggers = (key) => {
            const counts = {};
            cravings.forEach(craving => {
                if (craving[key]) counts[craving[key]] = (counts[craving[key]] || 0) + 1;
            });
            return Object.entries(counts)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 3)
                .map(([name, value]) => ({ 
                    name: name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), 
                    value,
                    percentage: Math.round((value / totalCravings) * 100)
                }));
        };

        return {
            totalCravings,
            resistedCravings,
            resistanceRate,
            avgIntensity,
            topFeelings: getTopTriggers('feeling'),
            topActivities: getTopTriggers('activity')
        };
    }, [cravings]);

    const getMotivationalMessage = () => {
        if (!analytics) return "Start logging to unlock insights";
        if (analytics.resistanceRate === 0) return "Every craving you beat is progress";
        if (analytics.resistanceRate < 50) return "You're building strength with each log";
        if (analytics.resistanceRate < 80) return "Great progress! Keep it up";
        return "Amazing self-control! You're crushing it";
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
            <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
                <CravingLogModal isOpen={isLoggingCraving} onClose={() => setIsLoggingCraving(false)} onSave={loadCravings} />
                <TipModal isOpen={!!selectedTip} onClose={() => setSelectedTip(null)} tipName={selectedTip} />

                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Cravings</h1>
                    <p className="text-gray-600">Tools to help you through difficult moments</p>
                </motion.div>

                {/* Motivational Quote Card */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-lg overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                        <Brain className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-800">Remember Why You Started</h3>
                                </div>
                                <Button variant="ghost" size="icon" onClick={handleManualRotate} className="w-8 h-8 hover:bg-blue-100">
                                    <RefreshCw className={`w-4 h-4 text-blue-600 ${isQuoteAnimating ? 'animate-spin' : ''}`} />
                                </Button>
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.p
                                    key={quoteIndex}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                    className="text-gray-700 text-lg leading-relaxed italic"
                                >
                                    "{MOTIVATIONAL_QUOTES[quoteIndex]}"
                                </motion.p>
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Log Craving CTA */}
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                    <Button 
                        onClick={() => setIsLoggingCraving(true)}
                        className={`w-full h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg ${!analytics ? 'animate-pulse' : ''}`}
                        size="lg"
                    >
                        <Plus className="w-5 h-5 mr-3" />
                        Log Craving
                    </Button>
                </motion.div>

                {/* Our Tips Section */}
                <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <div className="flex items-center gap-3 mb-6">
                        <Target className="w-6 h-6 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-900">Our Tips</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {TIPS.map((tip, index) => (
                            <motion.div
                                key={tip.name}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + (index * 0.05) }}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Card 
                                    onClick={() => setSelectedTip(tip.name)}
                                    className="p-4 cursor-pointer hover:shadow-lg transition-all duration-200 bg-white/80 backdrop-blur-sm border-0 h-full"
                                >
                                    <div className="flex flex-col items-center text-center space-y-3">
                                        <div className={`w-14 h-14 rounded-2xl ${tip.color} flex items-center justify-center shadow-sm`}>
                                            <tip.icon className={`w-7 h-7 ${tip.iconColor}`} />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-800 text-base mb-1">{tip.name}</h4>
                                            <p className="text-sm text-gray-600 mb-2">{tip.description}</p>
                                            <Badge variant="secondary" className="text-xs font-medium">
                                                {tip.time}
                                            </Badge>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* Your Insights Section */}
                <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <TrendingUp className="w-6 h-6 text-green-600" />
                            <h2 className="text-2xl font-bold text-gray-900">Your Insights</h2>
                        </div>
                        {cravings.length > 0 && (
                            <Select value={timeFilter} onValueChange={setTimeFilter}>
                                <SelectTrigger className="w-32">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="7d">Last 7 days</SelectItem>
                                    <SelectItem value="30d">Last 30 days</SelectItem>
                                    <SelectItem value="90d">Last 90 days</SelectItem>
                                    <SelectItem value="all">All time</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    </div>

                    {error && (
                        <Card className="mb-6 border-red-200 bg-red-50">
                            <CardContent className="p-4 flex items-center gap-3">
                                <X className="w-5 h-5 text-red-500" />
                                <span className="text-red-700">{error}</span>
                            </CardContent>
                        </Card>
                    )}

                    {loading ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="animate-pulse">
                                        <div className="h-24 bg-gray-200 rounded-lg"></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : analytics ? (
                        <div className="space-y-6">
                            {/* Stats Dashboard */}
                            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-0 shadow-lg">
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                        <div className="text-center">
                                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Flame className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <div className="text-2xl font-bold text-blue-600 mb-1">{analytics.totalCravings}</div>
                                            <p className="text-sm text-gray-600">Total Logged</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <CheckCircle className="w-6 h-6 text-green-600" />
                                            </div>
                                            <div className="text-2xl font-bold text-green-600 mb-1">{analytics.resistedCravings}</div>
                                            <p className="text-sm text-gray-600">Resisted</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Target className="w-6 h-6 text-purple-600" />
                                            </div>
                                            <div className="text-2xl font-bold text-purple-600 mb-1">{analytics.resistanceRate.toFixed(0)}%</div>
                                            <p className="text-sm text-gray-600">Success Rate</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Activity className="w-6 h-6 text-orange-600" />
                                            </div>
                                            <div className="text-2xl font-bold text-orange-600 mb-1">{analytics.avgIntensity.toFixed(1)}</div>
                                            <p className="text-sm text-gray-600">Avg. Intensity</p>
                                        </div>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-green-200">
                                        <p className="text-center text-green-700 font-medium">{getMotivationalMessage()}</p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Top Triggers */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <Card className="shadow-lg border-0">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <Brain className="w-5 h-5 text-purple-600" />
                                            Top Feelings
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {analytics.topFeelings.length > 0 ? analytics.topFeelings.map((feeling, index) => (
                                            <div key={feeling.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xl">{FEELING_ICONS[feeling.name.toLowerCase()] || '🤔'}</span>
                                                    <span className="font-medium text-gray-800">{feeling.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-purple-600">{feeling.percentage}%</span>
                                                    <Badge variant="secondary">{feeling.value}</Badge>
                                                </div>
                                            </div>
                                        )) : (
                                            <p className="text-gray-500 text-center py-4">Not enough data yet</p>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card className="shadow-lg border-0">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <Activity className="w-5 h-5 text-green-600" />
                                            Top Activities
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {analytics.topActivities.length > 0 ? analytics.topActivities.map((activity, index) => (
                                            <div key={activity.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xl">{ACTIVITY_ICONS[activity.name.toLowerCase().replace(' ', '_')] || '📝'}</span>
                                                    <span className="font-medium text-gray-800">{activity.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-green-600">{activity.percentage}%</span>
                                                    <Badge variant="secondary">{activity.value}</Badge>
                                                </div>
                                            </div>
                                        )) : (
                                            <p className="text-gray-500 text-center py-4">Not enough data yet</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Recent Cravings */}
                            {cravings.length > 0 && (
                                <Card className="shadow-lg border-0">
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                <RefreshCw className="w-5 h-5 text-blue-600" />
                                                Recent Cravings
                                            </CardTitle>
                                            {cravings.length > 3 && (
                                                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                                                    View All <ArrowRight className="w-4 h-4 ml-1" />
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {cravings.slice(0, 3).map((craving) => (
                                            <div key={craving.id} className={`p-4 rounded-lg border-l-4 ${craving.did_smoke ? 'bg-red-50 border-red-400' : 'bg-green-50 border-green-400'}`}>
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant={craving.did_smoke ? "destructive" : "default"} className="font-medium">
                                                            {craving.did_smoke ? '❌ Smoked' : '✅ Resisted'}
                                                        </Badge>
                                                        <span className="text-sm font-semibold text-gray-700">
                                                            Intensity: {craving.intensity}/10
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        {format(new Date(craving.timestamp), 'MMM d, h:mm a')}
                                                    </span>
                                                </div>
                                                {(craving.feeling || craving.activity) && (
                                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                                        {craving.feeling && (
                                                            <span className="flex items-center gap-1">
                                                                {FEELING_ICONS[craving.feeling] || '🤔'} 
                                                                {craving.feeling.charAt(0).toUpperCase() + craving.feeling.slice(1)}
                                                            </span>
                                                        )}
                                                        {craving.activity && (
                                                            <span className="flex items-center gap-1">
                                                                {ACTIVITY_ICONS[craving.activity] || '📝'} 
                                                                {craving.activity.replace('_', ' ').charAt(0).toUpperCase() + craving.activity.slice(1)}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    ) : (
                        <Card className="p-8 text-center bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-lg">
                            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Brain className="w-10 h-10 text-blue-600" />
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-800 mb-3">No Craving Data Yet</h3>
                            <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                Start logging your cravings to unlock personalized insights and patterns that will help you on your journey.
                            </p>
                            <Button 
                                onClick={() => setIsLoggingCraving(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
                                size="lg"
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                Log Your First Craving
                            </Button>
                        </Card>
                    )}
                </motion.section>
            </div>
        </div>
    );
}