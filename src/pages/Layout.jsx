

import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { User } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { Home, Trophy, BarChart3, User as UserIcon, RefreshCw, AlertTriangle, Wifi, WifiOff, Brain } from "lucide-react";
import useCoffeeSupport from "./components/support/useCoffeeSupport";
import CoffeeSupportPopup from "./components/support/CoffeeSupportPopup";
import { UserProvider, useUser } from "./components/context/UserContext";
import { Button } from "@/components/ui/button";
import ErrorBoundary from "./components/common/ErrorBoundary";

const navigationItems = [
  { name: "Home", href: "Home", icon: Home },
  { name: "Progress", href: "Stats", icon: BarChart3 },
  { name: "Cravings", href: "Cravings", icon: Brain },
  { name: "Awards", href: "Awards", icon: Trophy },
  { name: "Profile", href: "Account", icon: UserIcon },
];

function AppLayout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: userLoading, error, isOfflineMode, refetchUser } = useUser();
  const [isNavigating, setIsNavigating] = useState(false); // Changed from true to false

  const {
    showPopup: showCoffeePopup,
    trackInteraction,
    handleBuyMeCoffee,
    handleMaybeLater,
    handleNeverAsk
  } = useCoffeeSupport();

  useEffect(() => {
    // Simplified routing logic to prevent infinite loops
    if (userLoading) {
      setIsNavigating(true);
      return;
    }
    
    setIsNavigating(true);
    
    // Use setTimeout to prevent blocking the UI
    setTimeout(() => {
      try {
        if (!currentPageName) {
            navigate(createPageUrl("Home"));
            return;
        }

        if (user) {
          if (!user.onboarding_completed && currentPageName !== "Onboarding") {
            navigate(createPageUrl("Onboarding"));
          } else if (user.onboarding_completed && (currentPageName === "Onboarding" || currentPageName === "Welcome")) {
            navigate(createPageUrl("Home"));
          } else {
            setIsNavigating(false);
          }
        } else {
          if (currentPageName !== "Welcome") {
            navigate(createPageUrl("Welcome"));
          } else {
            setIsNavigating(false);
          }
        }
      } catch (routingError) {
        console.error("Routing error:", routingError);
        navigate(createPageUrl("Home"));
      }
    }, 100);
  }, [currentPageName, navigate, user, userLoading]); // Removed error, isOfflineMode from dependencies as they are not used in this specific routing logic anymore

  // Simplified error display
  if (error && !userLoading && !isOfflineMode) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-red-50 text-center p-4">
        <div className="max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-red-700 mb-2">Connection Error</h2>
          <p className="text-red-600 mb-4">
            Unable to connect to our services. Please check your internet connection.
          </p>
          <Button
            onClick={() => refetchUser()}
            className="bg-red-600 hover:bg-red-700" // Removed w-full
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          {/* Removed Restart App button */}
        </div>
      </div>
    );
  }

  // Faster loading screen
  if (isNavigating || userLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
        <div className="flex flex-col items-center space-y-4"> {/* Changed space-y-6 to space-y-4 */}
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div> {/* Simplified spinner */}
          <h2 className="text-xl font-bold text-gray-700">BreatheFree</h2> {/* Changed text styling */}
          {isOfflineMode && <p className="text-sm text-yellow-600">Starting offline mode...</p>} {/* Changed text styling and condition */}
        </div>
      </div>
    );
  }

  // Handle special pages without navigation
  if (currentPageName === "Onboarding" || currentPageName === "Welcome") {
    return <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 font-sans" onClick={trackInteraction}>
      {/* Offline Mode Banner */}
      {isOfflineMode && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2">
          <div className="flex items-center justify-center gap-2 text-yellow-800 text-sm">
            <WifiOff className="w-4 h-4" />
            <span>Offline Mode - Some features may be limited</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetchUser()}
              className="text-yellow-700 hover:bg-yellow-100 text-xs px-2 py-1 h-auto"
            >
              Reconnect
            </Button>
          </div>
        </div>
      )}

      {/* Removed the empty header */}

      <div className="pb-24">
        <main className="min-h-screen">{children}</main>
      </div>
      
      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 z-50">
        <div className="flex justify-around items-center h-20 max-w-lg mx-auto px-2">
          {navigationItems.map((item) => {
            const isActive = location.pathname.includes(item.href) || 
                            (item.href === "Home" && (location.pathname === "/" || location.pathname === ""));
            const NavIcon = item.icon;
            return (
              <Link
                key={item.name}
                to={createPageUrl(item.href)}
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 min-w-[56px] ${
                  isActive 
                    ? "bg-gradient-to-br from-blue-500 to-emerald-500 text-white shadow-lg scale-105" 
                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 active:scale-95"
                }`}
              >
                <NavIcon className={`w-5 h-5 mb-1 transition-transform ${isActive ? 'scale-110' : ''}`} />
                <span className={`text-xs font-medium ${isActive ? 'text-white' : ''}`}>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CoffeeSupportPopup 
        isOpen={showCoffeePopup}
        onBuyMeCoffee={handleBuyMeCoffee}
        onMaybeLater={handleMaybeLater}
        onNeverAsk={handleNeverAsk}
      />
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <ErrorBoundary>
      <UserProvider>
        <AppLayout currentPageName={currentPageName || "Home"}>
          {children}
        </AppLayout>
      </UserProvider>
    </ErrorBoundary>
  );
}

