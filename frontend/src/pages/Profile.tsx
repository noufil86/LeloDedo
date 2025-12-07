import { motion } from "framer-motion";
import { User, Mail, Calendar, Star, Package, Wrench, Package2, Eye, EyeOff } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import api from "@/lib/api";

export default function Profile() {
  const { user, updateRole } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState(user);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  
  // Change password dialog state
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Fetch fresh profile data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.userId) return;
      try {
        setLoading(true);
        const response = await api.user.getProfile(user.userId);
        if (response.data) {
          setProfileData(response.data);
          setName(response.data.name);
          setEmail(response.data.email);
        }
      } catch (error) {
        setProfileData(user);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user?.userId]);

  const handleRoleToggle = () => {
    const newRole = user?.role === "borrower" ? "lender" : "borrower";
    updateRole(newRole);
    toast({
      title: "Role changed",
      description: `You are now a ${newRole.charAt(0).toUpperCase() + newRole.slice(1)}.`,
    });
  };

  const handleSave = () => {
    setIsEditing(false);
    toast({
      title: "Profile updated",
      description: "Your profile has been successfully updated.",
    });
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: "Error",
        description: "Please fill in all password fields",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "New password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await api.auth.changePassword(currentPassword, newPassword);
      
      toast({
        title: "Success",
        description: "Password changed successfully",
      });
      
      setShowPasswordDialog(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">Profile</h1>
            <p className="text-muted-foreground">Manage your account information</p>
          </div>

          {/* Profile Header */}
          <div className="glass-effect rounded-2xl p-8 border border-border">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl font-display font-bold">
                {profileData?.name?.charAt(0) || "U"}
              </div>
              
              <div className="flex-1">
                <h2 className="text-2xl font-display font-bold mb-1">{profileData?.name || "User"}</h2>
                <p className="text-muted-foreground mb-3">{profileData?.email || "No email"}</p>
                <div className="flex flex-wrap gap-2">
                  <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-sm font-medium text-primary capitalize">
                    {profileData?.role || "borrower"}
                  </div>
                  {profileData?.role !== "admin" && (
                    <div className="px-3 py-1 bg-secondary rounded-full text-sm font-medium flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                      {profileData?.rating ? parseFloat(String(profileData.rating)).toFixed(1) : "0"} Rating
                    </div>
                  )}
                </div>
              </div>

              <Button
                onClick={() => setIsEditing(!isEditing)}
                variant="outline"
              >
                {isEditing ? "Cancel" : "Edit Profile"}
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="glass-effect rounded-2xl p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm mb-1">Member Since</p>
                  <p className="text-xl font-display font-bold">
                    {profileData?.joinedDate ? new Date(profileData.joinedDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "N/A"}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm mb-1">Total Rentals</p>
                  <p className="text-xl font-display font-bold">{profileData?.totalRentals || 0}</p>
                </div>
                <Package className="h-8 w-8 text-accent" />
              </div>
            </div>

            {profileData?.role !== "admin" && (
              <div className="glass-effect rounded-2xl p-6 border border-border">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm mb-1">Average Rating</p>
                    <p className="text-xl font-display font-bold">{user?.rating}/5.0</p>
                  </div>
                  <Star className="h-8 w-8 text-yellow-500" />
                </div>
              </div>
            )}
          </div>

          {/* Profile Details */}
          <div className="glass-effect rounded-2xl p-8 border border-border">
            <h2 className="text-xl font-display font-semibold mb-6">Account Information</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                {isEditing ? (
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-secondary border-border"
                  />
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <span>{user?.name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                {isEditing ? (
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-secondary border-border"
                  />
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <span>{user?.email}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Account Type</label>
                <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                  <span className="capitalize">{user?.role}</span>
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSave}
                    className="flex-1 glow-effect bg-gradient-to-r from-primary to-accent"
                  >
                    Save Changes
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      setName(user?.name || "");
                      setEmail(user?.email || "");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Role Toggle Section */}
          {user?.role !== "admin" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-effect rounded-2xl p-8 border border-border"
            >
              <h2 className="text-xl font-display font-semibold mb-4">User Type</h2>
              <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                <div className="flex items-center gap-3">
                  {user?.role === "borrower" ? (
                    <Package2 className="h-6 w-6 text-primary" />
                  ) : (
                    <Wrench className="h-6 w-6 text-accent" />
                  )}
                  <div>
                    <p className="font-medium capitalize">{user?.role}</p>
                    <p className="text-sm text-muted-foreground">
                      {user?.role === "borrower" 
                        ? "Browse and rent tools from others"
                        : "List your tools and earn by lending"}
                    </p>
                  </div>
                </div>
                <motion.div
                  whileTap={{ scale: 0.95 }}
                >
                  <Switch
                    checked={user?.role === "lender"}
                    onCheckedChange={handleRoleToggle}
                    className="data-[state=checked]:bg-accent"
                  />
                </motion.div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                Switch between Borrower and Lender anytime
              </p>
            </motion.div>
          )}

          {/* Security Section */}
          <div className="glass-effect rounded-2xl p-8 border border-border">
            <h2 className="text-xl font-display font-semibold mb-4">Security</h2>
            <div className="space-y-4">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setShowPasswordDialog(true)}
              >
                Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Two-Factor Authentication
              </Button>
            </div>
          </div>

          {/* Change Password Dialog */}
          <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
            <DialogContent className="bg-background border-border max-w-md">
              <DialogHeader>
                <DialogTitle>Change Password</DialogTitle>
                <DialogDescription>
                  Enter your current password and choose a new password
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Current Password</label>
                  <div className="relative">
                    <Input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter your current password"
                      className="bg-secondary border-border pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">New Password</label>
                  <div className="relative">
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter your new password"
                      className="bg-secondary border-border pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your new password"
                    className="bg-secondary border-border"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleChangePassword}
                  disabled={loading}
                  className="flex-1 glow-effect bg-gradient-to-r from-primary to-accent"
                >
                  {loading ? "Changing..." : "Change Password"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPasswordDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>
      </main>
    </div>
  );
}
