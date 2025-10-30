import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  Briefcase,
  Globe,
  Linkedin,
  Twitter,
  Github,
  Camera,
  Trash2,
  Settings,
  Shield,
  Bell,
  Moon,
  Sun,
  Eye,
  EyeOff,
  Calendar,
  Users,
  Award,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Upload,
  X,
  Edit,
  Save,
  Loader2,
  Star,
  Eye as EyeIcon,
  ExternalLink,
  Share2,
  ArrowLeft,
  Plus,
  Minus,
} from "lucide-react";
import {
  userProfileApi,
  type UserProfile,
  type UpdateProfileRequest,
  type ChangePasswordRequest,
  type UpdatePreferencesRequest,
} from "@/services/userProfileApi";
import { getImageUrl } from "@/utils/imageUtils";

interface ActivitySummary {
  statistics?: {
    totalRegistrations?: number;
    eventsAttended?: number;
    workshopsCompleted?: number;
    eventsOrganized?: number;
  };
  lastLoginAt?: string;
}

const UserProfilePage: React.FC = () => {
  // URL params and navigation
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();

  // State management
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activity, setActivity] = useState<ActivitySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [showProfileCompletionBanner, setShowProfileCompletionBanner] =
    useState(false);

  // Form hooks
  const profileForm = useForm<UpdateProfileRequest>();
  const passwordForm = useForm<ChangePasswordRequest>();
  const preferencesForm = useForm<UpdatePreferencesRequest>();

  // File refs
  const profilePictureRef = useRef<HTMLInputElement>(null);

  // Load data on mount or when userId changes
  const loadProfileData = async () => {
    try {
      setLoading(true);

      let profileData: UserProfile;
      let activityData: ActivitySummary | null;

      if (userId) {
        // Viewing a specific user's profile - fetch public profile
        console.log("Loading profile for user ID:", userId);
        profileData = (await userProfileApi.getPublicProfile(
          userId,
        )) as UserProfile;
        // For now, we don't load activity for other users
        activityData = null;
      } else {
        // No userId in URL - fetch current user and redirect to their profile
        const [myProfile, myActivity] = await Promise.all([
          userProfileApi.getProfile(),
          userProfileApi.getActivitySummary(),
        ]);
        profileData = myProfile;
        activityData = myActivity;

        // Redirect to /user/:userId for consistency
        if (myProfile.id && window.location.pathname === "/profile") {
          navigate(`/user/${myProfile.id}`, { replace: true });
          return;
        }
      }

      console.log("Profile data received:", profileData);
      console.log("User name:", profileData.name);
      console.log("User email:", profileData.email);

      setProfile(profileData);
      setActivity(activityData);

      // Get current user's profile to compare
      if (!currentUserId) {
        try {
          const myProfile = await userProfileApi.getProfile();
          setCurrentUserId(myProfile.id);
          setIsOwnProfile(!userId || userId === myProfile.id);

          // Check if profile is incomplete (only for own profile)
          if (!userId || userId === myProfile.id) {
            const isIncomplete =
              !myProfile.phone ||
              !myProfile.city ||
              !myProfile.country ||
              !myProfile.jobTitle ||
              !myProfile.organization ||
              !myProfile.bio;
            setShowProfileCompletionBanner(isIncomplete);
          }
        } catch (error) {
          console.log("Could not get current user ID");
          setIsOwnProfile(false);
        }
      } else {
        setIsOwnProfile(!userId || userId === currentUserId);

        // Check if profile is incomplete (only for own profile)
        if (!userId || userId === currentUserId) {
          const isIncomplete =
            !profileData.phone ||
            !profileData.city ||
            !profileData.country ||
            !profileData.jobTitle ||
            !profileData.organization ||
            !profileData.bio;
          setShowProfileCompletionBanner(isIncomplete);
        }
      }

      // Only populate forms if viewing own profile
      if (!userId || (currentUserId && userId === currentUserId)) {
        profileForm.reset({
          name: profileData.name,
          email: profileData.email,
          gender: profileData.gender,
          branch: profileData.branch,
          phone: profileData.phone,
          bio: profileData.bio,
          organization: profileData.organization,
          jobTitle: profileData.jobTitle,
          city: profileData.city,
          country: profileData.country,
          linkedinUrl: profileData.linkedinUrl,
          twitterUrl: profileData.twitterUrl,
          githubUrl: profileData.githubUrl,
          websiteUrl: profileData.websiteUrl,
        });

        preferencesForm.reset({
          emailNotifications:
            profileData.preferences?.emailNotifications ?? true,
          smsNotifications: profileData.preferences?.smsNotifications ?? false,
          marketingEmails: profileData.preferences?.marketingEmails ?? false,
          language: profileData.preferences?.language ?? "en",
          timezone: profileData.preferences?.timezone ?? "UTC",
        });
      }
    } catch (error) {
      toast.error("Failed to load profile data");
      console.error("Profile load error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, [userId]);

  // Profile update handler
  const handleProfileUpdate = async (data: UpdateProfileRequest) => {
    try {
      setSaving(true);
      const updatedProfile = await userProfileApi.updateProfile(data);
      setProfile(updatedProfile);
      setIsEditing(false);

      // Check if profile is now complete
      const isStillIncomplete =
        !updatedProfile.phone ||
        !updatedProfile.city ||
        !updatedProfile.country ||
        !updatedProfile.jobTitle ||
        !updatedProfile.organization ||
        !updatedProfile.bio;
      setShowProfileCompletionBanner(isStillIncomplete);

      toast.success("Profile updated successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update profile";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  // Password change handler
  const handlePasswordChange = async (data: ChangePasswordRequest) => {
    try {
      setSaving(true);
      await userProfileApi.changePassword(data);
      passwordForm.reset();
      toast.success("Password changed successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to change password";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  // Preferences update handler
  const handlePreferencesUpdate = async (data: UpdatePreferencesRequest) => {
    try {
      setSaving(true);
      const updatedProfile = await userProfileApi.updatePreferences(data);
      setProfile(updatedProfile);
      toast.success("Preferences updated successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update preferences";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  // Profile picture upload handler
  const handleImageUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, WebP)");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    try {
      setUploading(true);
      const updatedProfile = await userProfileApi.uploadProfilePicture(
        file,
        "profile",
      );
      setProfile(updatedProfile);
      toast.success("Profile picture updated successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to upload profile picture";
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  // Profile picture delete handler
  const handleImageDelete = async () => {
    try {
      setSaving(true);
      const updatedProfile = await userProfileApi.deleteProfilePicture("profile");
      setProfile(updatedProfile);
      toast.success("Profile picture removed");
    } catch (error) {
      toast.error("Failed to remove profile picture");
    } finally {
      setSaving(false);
    }
  };

  // Account deactivation handler
  const handleDeactivateAccount = async () => {
    try {
      await userProfileApi.deactivateAccount();
      toast.success("Account deactivated successfully");
      // Optionally redirect to login or show deactivation message
    } catch (error) {
      toast.error("Failed to deactivate account");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Loading Profile
          </h3>
          <p className="text-gray-400">Please wait...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-700/50">
            <User className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Profile Not Found
          </h3>
          <p className="text-gray-400 mb-4">
            Unable to load your profile information.
          </p>
          <Button onClick={() => window.history.back()} variant="outline" className="border-gray-700/50 text-gray-300 hover:bg-gray-800/50">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header - Feed Style */}
        <div className="flex items-center justify-between mb-8 bg-gray-900/50 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-gray-700/50">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.history.back()}
              className="text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-xl transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="h-6 w-px bg-gray-700/50"></div>
            <h1 className="text-lg font-semibold text-white">User Profile</h1>
          </div>
          <div className="flex items-center gap-3">
            {isOwnProfile && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="border-gray-700/50 text-gray-300 hover:bg-gray-800/50 hover:text-white rounded-xl transition-all duration-300"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: profile.name,
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Profile link copied!");
                }
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all duration-300 shadow-lg"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Profile
            </Button>
          </div>
        </div>

        {/* Profile Completion Banner */}
        {showProfileCompletionBanner && isOwnProfile && (
          <div className="mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-4 border border-blue-500 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold text-lg mb-1">
                  Complete Your Profile
                </h3>
                <p className="text-blue-100 text-sm mb-3">
                  Your profile is incomplete. Add more information to help
                  others connect with you!
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-blue-100">
                  {!profile.phone && (
                    <span className="px-2 py-1 bg-white/20 rounded flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      Phone
                    </span>
                  )}
                  {!profile.city && (
                    <span className="px-2 py-1 bg-white/20 rounded flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      City
                    </span>
                  )}
                  {!profile.country && (
                    <span className="px-2 py-1 bg-white/20 rounded flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      Country
                    </span>
                  )}
                  {!profile.jobTitle && (
                    <span className="px-2 py-1 bg-white/20 rounded flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />
                      Job Title
                    </span>
                  )}
                  {!profile.organization && (
                    <span className="px-2 py-1 bg-white/20 rounded flex items-center gap-1">
                      <Building className="w-3 h-3" />
                      Organization
                    </span>
                  )}
                  {!profile.bio && (
                    <span className="px-2 py-1 bg-white/20 rounded flex items-center gap-1">
                      <User className="w-3 h-3" />
                      Bio
                    </span>
                  )}
                </div>
              </div>
              <Button
                onClick={() => {
                  setIsEditing(true);
                  setShowProfileCompletionBanner(false);
                }}
                size="sm"
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                Complete Now
              </Button>
            </div>
          </div>
        )}

        {/* Edit Profile Modal */}
        {isEditing && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-700/50 shadow-2xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Edit className="w-5 h-5 text-gray-400" />
                    Edit Profile
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(false)}
                    className="text-gray-400 hover:text-white hover:bg-gray-800/50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <form
                  onSubmit={profileForm.handleSubmit(handleProfileUpdate)}
                  className="space-y-6"
                >
                  {/* Basic Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Basic Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="editName" className="text-gray-300">
                          Full Name *
                        </Label>
                        <Input
                          id="editName"
                          {...profileForm.register("name")}
                          placeholder="Enter your full name"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editEmail" className="text-gray-300">
                          Email Address *
                        </Label>
                        <Input
                          id="editEmail"
                          type="email"
                          {...profileForm.register("email")}
                          placeholder="Enter your email"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editGender" className="text-gray-300">
                          Gender
                        </Label>
                        <Select
                          value={profileForm.watch("gender") || ""}
                          onValueChange={(value) =>
                            profileForm.setValue(
                              "gender",
                              value as "male" | "female" | "other",
                            )
                          }
                        >
                          <SelectTrigger className="h-12 bg-gray-800/50 border-gray-700/50 text-white focus:border-blue-500/50 focus:ring-blue-500/50">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-700/50">
                            <SelectItem value="male" className="text-white focus:bg-gray-700 focus:text-white">Male</SelectItem>
                            <SelectItem value="female" className="text-white focus:bg-gray-700 focus:text-white">Female</SelectItem>
                            <SelectItem value="other" className="text-white focus:bg-gray-700 focus:text-white">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Professional Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label
                          htmlFor="editJobTitle"
                          className="text-gray-300"
                        >
                          Job Title
                        </Label>
                        <Input
                          id="editJobTitle"
                          {...profileForm.register("jobTitle")}
                          placeholder="Your position"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="editOrganization"
                          className="text-gray-300"
                        >
                          Organization
                        </Label>
                        <Input
                          id="editOrganization"
                          {...profileForm.register("organization")}
                          placeholder="Company or Institution"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editBranch" className="text-gray-300">
                          Branch/Department
                        </Label>
                        <Input
                          id="editBranch"
                          {...profileForm.register("branch")}
                          placeholder="e.g. Computer Science"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="editPhone" className="text-gray-300">
                          Phone Number
                        </Label>
                        <Input
                          id="editPhone"
                          {...profileForm.register("phone")}
                          placeholder="+1 (555) 123-4567"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editCity" className="text-gray-300">
                          City
                        </Label>
                        <Input
                          id="editCity"
                          {...profileForm.register("city")}
                          placeholder="City name"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editCountry" className="text-gray-300">
                          Country
                        </Label>
                        <Input
                          id="editCountry"
                          {...profileForm.register("country")}
                          placeholder="Country name"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">
                      About You
                    </h3>
                    <div className="space-y-2">
                      <Label htmlFor="editBio" className="text-gray-300">
                        Bio
                      </Label>
                      <Textarea
                        id="editBio"
                        {...profileForm.register("bio")}
                        placeholder="Tell us about yourself..."
                        rows={4}
                        className="resize-none bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                      />
                    </div>
                  </div>

                  {/* Social Links */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Social Links
                    </h3>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <Label
                          htmlFor="editLinkedin"
                          className="text-gray-300"
                        >
                          LinkedIn URL
                        </Label>
                        <Input
                          id="editLinkedin"
                          {...profileForm.register("linkedinUrl")}
                          placeholder="https://linkedin.com/in/yourprofile"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editTwitter" className="text-gray-300">
                          Twitter URL
                        </Label>
                        <Input
                          id="editTwitter"
                          {...profileForm.register("twitterUrl")}
                          placeholder="https://twitter.com/yourprofile"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editGithub" className="text-gray-300">
                          GitHub URL
                        </Label>
                        <Input
                          id="editGithub"
                          {...profileForm.register("githubUrl")}
                          placeholder="https://github.com/yourprofile"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editWebsite" className="text-gray-300">
                          Website URL
                        </Label>
                        <Input
                          id="editWebsite"
                          {...profileForm.register("websiteUrl")}
                          placeholder="https://yourwebsite.com"
                          className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-gray-700/50">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="flex-1 bg-blue-500 hover:bg-blue-600"
                    >
                      {saving ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      Save Changes
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      className="border-gray-700/50 text-gray-300 hover:bg-gray-800/50"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Professional User Profile Card - Feed Style */}
        <Card className="relative mb-8 overflow-hidden border border-gray-700/50 shadow-2xl bg-gray-900/50 backdrop-blur-xl">
          <CardContent className="relative p-0">
            {/* Top Section with IEEE Logo */}
            <div className="relative bg-gray-800/50 px-6 sm:px-8 py-6 border-b border-gray-700/50">
              <div className="flex items-center justify-between">
                {/* IEEE Logo & Branch */}
                <div className="flex items-center gap-4">
                  <div className="bg-gray-900/80 p-2 rounded-lg shadow-lg border border-gray-700/50">
                    <img 
                      src="/ieeelogo.png" 
                      alt="IEEE Logo" 
                      className="h-8 sm:h-16 w-auto"
                    />
                  </div>
            
                </div>

                {/* Quick Info Pills */}
                <div className="flex flex-wrap gap-2">
                  {profile.phone && (
                    <div className="flex items-center gap-1 bg-gray-700/50 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-gray-300 border border-gray-600/50">
                      <Phone className="w-3 h-3" />
                      <span className="hidden sm:inline">Phone</span>
                    </div>
                  )}
                  {profile.city && (
                    <div className="flex items-center gap-1 bg-gray-700/50 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-gray-300 border border-gray-600/50">
                      <MapPin className="w-3 h-3" />
                      <span className="hidden sm:inline">City</span>
                    </div>
                  )}
                  {profile.country && (
                    <div className="flex items-center gap-1 bg-gray-700/50 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-gray-300 border border-gray-600/50">
                      <Globe className="w-3 h-3" />
                      <span className="hidden sm:inline">Country</span>
                    </div>
                  )}
                  {profile.organization && (
                    <div className="flex items-center gap-1 bg-gray-700/50 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-gray-300 border border-gray-600/50">
                      <Building className="w-3 h-3" />
                      <span className="hidden sm:inline">Organization</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Main Profile Section */}
            <div className="relative bg-gray-900/50 px-6 sm:px-8 py-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Enhanced Avatar */}
                <div className="relative group flex-shrink-0">
                  <div className="p-1.5 bg-gray-700/50 rounded-full shadow-2xl ring-4 ring-gray-600/20 border border-gray-600/50">
                    <Avatar className="w-28 h-28 sm:w-32 sm:h-32 border-4 border-gray-700 shadow-xl">
                      <AvatarImage
                        src={getImageUrl(profile.profilePicture)}
                        alt={profile.name}
                        className="object-cover"
                      />
                      <AvatarFallback className="text-4xl bg-gradient-to-br from-gray-700 to-gray-800 text-white font-bold">
                        {profile.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  {isOwnProfile && (
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-full flex items-center justify-center">
                      <input
                        ref={profilePictureRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          e.target.files?.[0] &&
                          handleImageUpload(e.target.files[0])
                        }
                      />
                      <Button
                        onClick={() => profilePictureRef.current?.click()}
                        disabled={uploading}
                        size="sm"
                        className="bg-gray-800 text-white hover:bg-gray-700 rounded-full shadow-lg border border-gray-600/50"
                      >
                        <Camera className="w-4 h-4 mr-1" />
                        <span className="text-xs">Edit</span>
                      </Button>
                    </div>
                  )}
                  
                  {/* Verification Badge */}
                  {profile.isEmailVerified && (
                    <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-1.5 shadow-lg border-2 border-gray-900">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>

                {/* Profile Information */}
                <div className="flex-1 text-center sm:text-left space-y-4 min-w-0">
                  {/* Name and Bio */}
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
                      <h1 className="text-3xl sm:text-4xl font-bold text-white drop-shadow-lg truncate">
                        {profile.name || profile.email || "User"}
                      </h1>
                      {profile.isActive && (
                        <span className="inline-flex items-center gap-1.5 text-xs bg-green-500/20 text-green-300 px-3 py-1 rounded-full border border-green-500/30">
                          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                          Active
                        </span>
                      )}
                    </div>
                    
                    {profile.bio && (
                      <p className="text-gray-300 text-base sm:text-lg leading-relaxed max-w-3xl">
                        {profile.bio}
                      </p>
                    )}
                  </div>

                  {/* Professional Details */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                    {profile.jobTitle && (
                      <div className="flex items-center gap-2 bg-gray-700/50 backdrop-blur-md rounded-lg px-4 py-2 text-sm font-medium text-gray-300 border border-gray-600/50 hover:bg-gray-700/70 transition-colors">
                        <Briefcase className="w-4 h-4 text-gray-400" />
                        <span>{profile.jobTitle}</span>
                      </div>
                    )}
                    {profile.organization && (
                      <div className="flex items-center gap-2 bg-gray-700/50 backdrop-blur-md rounded-lg px-4 py-2 text-sm font-medium text-gray-300 border border-gray-600/50 hover:bg-gray-700/70 transition-colors">
                        <Building className="w-4 h-4 text-gray-400" />
                        <span>{profile.organization}</span>
                      </div>
                    )}
                    {profile.branch && (
                      <div className="flex items-center gap-2 bg-gray-700/50 backdrop-blur-md rounded-lg px-4 py-2 text-sm font-medium text-gray-300 border border-gray-600/50 hover:bg-gray-700/70 transition-colors">
                        <Award className="w-4 h-4 text-gray-400" />
                        <span>{profile.branch}</span>
                      </div>
                    )}
                  </div>

                  {/* Location */}
                  {(profile.city || profile.country) && (
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-gray-300">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {[profile.city, profile.country]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Footer */}
            <div className="bg-gray-800/50 px-6 sm:px-8 py-4 border-t border-gray-700/50">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {/* Total Registrations */}
                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <div className="p-2 bg-white/10 rounded-lg">
                      <Calendar className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {activity?.statistics?.totalRegistrations || 0}
                      </div>
                      <div className="text-xs text-gray-400 font-medium">Registrations</div>
                    </div>
                  </div>
                </div>

                {/* Events Attended */}
                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <div className="p-2 bg-white/10 rounded-lg">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {activity?.statistics?.eventsAttended || 0}
                      </div>
                      <div className="text-xs text-gray-400 font-medium">Events</div>
                    </div>
                  </div>
                </div>

                {/* Workshops */}
                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <div className="p-2 bg-white/10 rounded-lg">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {activity?.statistics?.workshopsCompleted || 0}
                      </div>
                      <div className="text-xs text-gray-400 font-medium">Workshops</div>
                    </div>
                  </div>
                </div>

                {/* Member Since */}
                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <div className="p-2 bg-white/10 rounded-lg">
                      <Star className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {profile.createdAt
                          ? new Date(profile.createdAt).getFullYear()
                          : new Date().getFullYear()}
                      </div>
                      <div className="text-xs text-gray-400 font-medium">Member</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Section */}
            <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <User className="w-5 h-5 text-gray-400" />
                  About
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 leading-relaxed">
                  {profile.bio ||
                    "No bio available yet. Tell the community about yourself, your interests, and your IEEE journey."}
                </p>
              </CardContent>
            </Card>

            {/* Professional Information Card */}
            {(profile.jobTitle || profile.organization || profile.branch) && (
              <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Briefcase className="w-5 h-5 text-gray-400" />
                    Professional Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.jobTitle && (
                    <div className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                      <div className="mt-1">
                        <Briefcase className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 mb-1">Position</p>
                        <p className="text-white font-semibold">
                          {profile.jobTitle}
                        </p>
                      </div>
                    </div>
                  )}

                  {profile.organization && (
                    <div className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                      <div className="mt-1">
                        <Building className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 mb-1">
                          Organization
                        </p>
                        <p className="text-white font-semibold">
                          {profile.organization}
                        </p>
                      </div>
                    </div>
                  )}

                  {profile.branch && (
                    <div className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                      <div className="mt-1">
                        <Building className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 mb-1">
                          Branch/Department
                        </p>
                        <p className="text-white font-semibold">
                          {profile.branch}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Last Activity */}
            {activity?.lastLoginAt && (
              <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <TrendingUp className="w-5 h-5 text-gray-400" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                    <span className="text-gray-300 text-sm font-medium">
                      Last Active
                    </span>
                    <span className="text-white font-semibold text-sm">
                      {new Date(activity.lastLoginAt).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Contact Information */}
            <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Mail className="w-5 h-5 text-gray-400" />
                  Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {profile.email}
                    </p>
                    <p className="text-xs text-gray-400 font-medium">Email</p>
                  </div>
                </div>

                {profile.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {profile.phone}
                      </p>
                      <p className="text-xs text-gray-400 font-medium">
                        Phone
                      </p>
                    </div>
                  </div>
                )}

                {(profile.city || profile.country) && (
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {[profile.city, profile.country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <p className="text-xs text-gray-400 font-medium">
                        Location
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Social Links */}
            {(profile.linkedinUrl ||
              profile.twitterUrl ||
              profile.githubUrl ||
              profile.websiteUrl) && (
              <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Globe className="w-5 h-5 text-gray-400" />
                    Social Links
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 hover:bg-gray-800/50 p-2 rounded-lg transition-colors border border-transparent hover:border-gray-700/50"
                    >
                      <Linkedin className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">
                          LinkedIn
                        </p>
                        <p className="text-xs text-gray-400">View profile</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-gray-500" />
                    </a>
                  )}

                  {profile.twitterUrl && (
                    <a
                      href={profile.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 hover:bg-gray-800/50 p-2 rounded-lg transition-colors border border-transparent hover:border-gray-700/50"
                    >
                      <Twitter className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">
                          Twitter
                        </p>
                        <p className="text-xs text-gray-400">Follow me</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-gray-500" />
                    </a>
                  )}

                  {profile.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 hover:bg-gray-800/50 p-2 rounded-lg transition-colors border border-transparent hover:border-gray-700/50"
                    >
                      <Github className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">GitHub</p>
                        <p className="text-xs text-gray-400">
                          View repositories
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-gray-500" />
                    </a>
                  )}

                  {profile.websiteUrl && (
                    <a
                      href={profile.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 hover:bg-gray-800/50 p-2 rounded-lg transition-colors border border-transparent hover:border-gray-700/50"
                    >
                      <Globe className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">
                          Website
                        </p>
                        <p className="text-xs text-gray-400">Visit site</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-gray-500" />
                    </a>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Settings Tabs - Only show for own profile */}
        {isOwnProfile && (
          <Tabs defaultValue="security" className="mt-8">
            <TabsList className="bg-gray-900/50 border border-gray-700/50">
              <TabsTrigger value="security" className="data-[state=active]:bg-gray-700/50 data-[state=active]:text-white text-gray-400">Security</TabsTrigger>
              <TabsTrigger value="preferences" className="data-[state=active]:bg-gray-700/50 data-[state=active]:text-white text-gray-400">Preferences</TabsTrigger>
              <TabsTrigger value="account" className="data-[state=active]:bg-gray-700/50 data-[state=active]:text-white text-gray-400">Account</TabsTrigger>
            </TabsList>

            <TabsContent value="security">
              <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Shield className="w-5 h-5 text-gray-400" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={passwordForm.handleSubmit(handlePasswordChange)}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label className="text-gray-300">Current Password</Label>
                      <Input
                        type="password"
                        {...passwordForm.register("currentPassword")}
                        className="bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">New Password</Label>
                      <Input
                        type="password"
                        {...passwordForm.register("newPassword")}
                        className="bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Confirm Password</Label>
                      <Input
                        type="password"
                        {...passwordForm.register("confirmPassword")}
                        className="bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/50"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={saving}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      {saving && (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      )}
                      Update Password
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preferences">
              <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white">Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300">
                    Notification preferences coming soon.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="account">
              <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white">Danger Zone</CardTitle>
                </CardHeader>
                <CardContent>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Deactivate Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-gray-900 border-gray-700/50">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-white">Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-300">
                          This will permanently deactivate your account.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-gray-800 text-gray-300 border-gray-700/50 hover:bg-gray-700">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeactivateAccount}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Deactivate
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;
