import React, { useState, useEffect } from "react";
import { useUser } from "../components/context/UserContext";
import { User, GoalHistory } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, LogOut, Trash2, Save, User as UserIcon, Bell, Shield, Heart, Coffee, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, description }) => {
  if (!isOpen) return null;
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm}>Yes, I'm sure</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function Account() {
  const { user, loading: userLoading, refetchUser } = useUser();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    age: "",
    smoking_years: "",
    cigarettes_per_day_before: "",
    cost_per_pack: "",
    cigarettes_per_pack: "20",
    currency: "USD",
    daily_limit: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        age: user.age || "",
        smoking_years: user.smoking_years || "",
        cigarettes_per_day_before: user.cigarettes_per_day_before || "",
        cost_per_pack: user.cost_per_pack || "",
        cigarettes_per_pack: user.cigarettes_per_pack || "20",
        currency: user.currency || "USD",
        daily_limit: user.daily_limit || ""
      });
    }
  }, [user]);

  const validateForm = () => {
    const errors = {};
    const age = parseInt(formData.age, 10);
    const smokingYears = parseInt(formData.smoking_years, 10);

    if (age && (age < 13 || age > 120)) {
      errors.age = "Please enter a valid age (13-120).";
    }
    if (smokingYears && smokingYears > age) {
      errors.smoking_years = "Years smoking cannot be greater than your age.";
    }
    if (parseInt(formData.cigarettes_per_day_before, 10) > 200) {
      errors.cigarettes_per_day_before = "Please enter a reasonable number.";
    }
    if (parseFloat(formData.cost_per_pack) > 1000) {
      errors.cost_per_pack = "Please enter a reasonable cost.";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const dataToUpdate = {
        ...formData,
        age: parseInt(formData.age, 10),
        smoking_years: parseInt(formData.smoking_years, 10),
        cigarettes_per_day_before: parseInt(formData.cigarettes_per_day_before, 10),
        cost_per_pack: parseFloat(formData.cost_per_pack),
        cigarettes_per_pack: parseInt(formData.cigarettes_per_pack, 10),
        daily_limit: parseInt(formData.daily_limit, 10),
      };

      await User.updateMyUserData(dataToUpdate);

      // If daily limit changed, create a new GoalHistory record
      if (user.daily_limit !== dataToUpdate.daily_limit) {
        await GoalHistory.create({
          date: new Date().toISOString(),
          limit: dataToUpdate.daily_limit
        });
      }

      setSuccess("Profile updated successfully!");
      refetchUser(); // Refetch user data to update context
    } catch (err) {
      console.error("Update failed:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const handleLogout = async () => {
    await User.logout();
    navigate(createPageUrl("Welcome"));
  };

  const handleDeleteAccount = async () => {
    try {
      await User.delete(user.id);
      await User.logout();
      navigate(createPageUrl("Welcome"));
    } catch (err) {
      console.error("Failed to delete account:", err);
      setError("Could not delete account. Please try again later.");
    }
  };

  if (loading || userLoading) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-lg mb-8"></div>
          <div className="h-48 bg-gray-200 rounded-lg mb-8"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Are you absolutely sure?"
        description="This action cannot be undone. This will permanently delete your account and all associated data."
      />

      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-blue-600" />
              Your Profile
            </CardTitle>
            <CardDescription>This information helps personalize your journey.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input id="full_name" value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" type="number" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} />
                  {validationErrors.age && <p className="text-red-500 text-xs">{validationErrors.age}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smoking_years">Years Smoking</Label>
                  <Input id="smoking_years" type="number" value={formData.smoking_years} onChange={(e) => setFormData({ ...formData, smoking_years: e.target.value })} />
                  {validationErrors.smoking_years && <p className="text-red-500 text-xs">{validationErrors.smoking_years}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="daily_limit">Daily Cigarette Goal</Label>
                  <Input id="daily_limit" type="number" value={formData.daily_limit} onChange={(e) => setFormData({ ...formData, daily_limit: e.target.value })} />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="text-sm font-medium text-gray-600">Financial Details (for stats calculation)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="cigarettes_per_day_before">Cigarettes per day (before)</Label>
                    <Input id="cigarettes_per_day_before" type="number" value={formData.cigarettes_per_day_before} onChange={(e) => setFormData({ ...formData, cigarettes_per_day_before: e.target.value })} />
                    {validationErrors.cigarettes_per_day_before && <p className="text-red-500 text-xs">{validationErrors.cigarettes_per_day_before}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cost_per_pack">Cost per pack</Label>
                    <Input id="cost_per_pack" type="number" value={formData.cost_per_pack} onChange={(e) => setFormData({ ...formData, cost_per_pack: e.target.value })} />
                    {validationErrors.cost_per_pack && <p className="text-red-500 text-xs">{validationErrors.cost_per_pack}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cigarettes_per_pack">Cigarettes per pack</Label>
                    <Input id="cigarettes_per_pack" type="number" value={formData.cigarettes_per_pack} onChange={(e) => setFormData({ ...formData, cigarettes_per_pack: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="CAD">CAD</SelectItem>
                        <SelectItem value="AUD">AUD</SelectItem>
                        <SelectItem value="NIS">NIS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button type="submit" disabled={loading}>
                  {loading ? <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
                </Button>
              </div>
            </form>
            {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
            {success && <p className="text-green-500 text-sm mt-4 text-center">{success}</p>}
          </CardContent>
        </Card>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bell className="w-5 h-5 text-purple-600" /> Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Notification settings will be available soon.</p>
          </CardContent>
        </Card>
      </motion.section>
      
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Heart className="w-5 h-5 text-pink-600" /> Support the App</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-center gap-4">
            <p className="text-gray-600 flex-1">If BreatheFree is helping you, consider supporting its development. Your help keeps the app free and improving for everyone.</p>
            <Button onClick={() => window.open('https://buymeacoffee.com/nadavsha', '_blank')}>
              <Coffee className="w-4 h-4 mr-2" /> Buy me a coffee
            </Button>
          </CardContent>
        </Card>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700"><Shield className="w-5 h-5" /> Danger Zone</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-0 md:flex md:justify-between md:items-center">
            <Button variant="outline" onClick={handleLogout} className="w-full md:w-auto">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
            <Button variant="destructive" onClick={() => setIsConfirmOpen(true)} className="w-full md:w-auto">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </Button>
          </CardContent>
        </Card>
      </motion.section>

    </div>
  );
}