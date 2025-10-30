import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Plus, User, Award, Image, Link, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import organizerApi, { OrganizerProfile } from "@/services/organizerApi";

interface Achievement {
  id: string;
  text: string;
}

interface ProfileData {
  fullName: string;
  jobTitle: string;
  email: string;
  location: string;
  mobilePhone: string;
  bio: string;
  logoUrl: string;
  bannerUrl: string;
  achievements: Achievement[];
  facebookLink: string;
  instagramLink: string;
  websiteLink: string;
}

interface EditProfileFormProps {
  profile: OrganizerProfile;
  onSave: (profile: OrganizerProfile) => void;
  onCancel: () => void;
}

const EditProfileFormLive: React.FC<EditProfileFormProps> = ({ profile, onSave, onCancel }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newAchievement, setNewAchievement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [profileData, setProfileData] = useState<ProfileData>({
    fullName: profile.name || '',
    jobTitle: profile.title || '',
    email: profile.email || '',
    location: profile.location || '',
    mobilePhone: profile.mobilePhone || '',
    bio: profile.bio || '',
    logoUrl: profile.logoUrl || '',
    bannerUrl: profile.bannerUrl || '',
    achievements: (profile.achievements || []).map((ach, index) => ({
      id: `ach-${index}`,
      text: ach
    })),
    facebookLink: profile.facebookLink || '',
    instagramLink: profile.instagramLink || '',
    websiteLink: profile.websiteLink || ''
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: Partial<OrganizerProfile>) => organizerApi.updateProfile(data),
    onSuccess: (updatedProfile) => {
      queryClient.invalidateQueries({ queryKey: ['organizerProfile'] });
      onSave(updatedProfile);
      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully.",
      });
    },
    onError: (error) => {
      console.error('Profile update error:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update your profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addAchievement = () => {
    if (newAchievement.trim()) {
      const newAchievementObj: Achievement = {
        id: Date.now().toString(),
        text: newAchievement.trim()
      };
      setProfileData(prev => ({
        ...prev,
        achievements: [...prev.achievements, newAchievementObj]
      }));
      setNewAchievement('');
      toast({
        title: "Achievement Added",
        description: "Your achievement has been added.",
      });
    }
  };

  const removeAchievement = (id: string) => {
    setProfileData(prev => ({
      ...prev,
      achievements: prev.achievements.filter(achievement => achievement.id !== id)
    }));
    toast({
      title: "Achievement Removed",
      description: "Achievement has been removed from your profile.",
    });
  };

  const handleSave = async () => {
    if (!profileData.fullName.trim() || !profileData.jobTitle.trim() || !profileData.location.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Full Name, Job Title, Location).",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const updateData: Partial<OrganizerProfile> = {
        name: profileData.fullName.trim(),
        title: profileData.jobTitle.trim(),
        location: profileData.location.trim(),
        mobilePhone: profileData.mobilePhone.trim() || undefined,
        bio: profileData.bio.trim() || undefined,
        logoUrl: profileData.logoUrl.trim() || undefined,
        bannerUrl: profileData.bannerUrl.trim() || undefined,
        achievements: profileData.achievements.map(ach => ach.text),
        facebookLink: profileData.facebookLink.trim() || undefined,
        instagramLink: profileData.instagramLink.trim() || undefined,
        websiteLink: profileData.websiteLink.trim() || undefined
      };

      await updateProfileMutation.mutateAsync(updateData);
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onCancel();
    toast({
      title: "Changes Cancelled",
      description: "Your changes have been discarded.",
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addAchievement();
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="border-form-border shadow-lg">
          <CardHeader className="bg-ieee-blue-light border-b border-ieee-blue-light">
            <CardTitle className="flex items-center gap-3 text-ieee-blue text-2xl font-bold">
              <User className="h-7 w-7" />
              Edit Profile Information
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              Update your professional details and media links.
            </p>
          </CardHeader>
          
          <CardContent className="p-8 space-y-6">
            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-foreground font-semibold">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                value={profileData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                className="border-form-border focus:border-form-focus focus:ring-form-focus"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Job Title */}
            <div className="space-y-2">
              <Label htmlFor="jobTitle" className="text-foreground font-semibold">
                Job Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="jobTitle"
                value={profileData.jobTitle}
                onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                placeholder="Enter your job title"
                className="border-form-border focus:border-form-focus focus:ring-form-focus"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground font-semibold">
                Email
              </Label>
              <Input
                id="email"
                value={profileData.email}
                disabled
                className="bg-muted border-form-border cursor-not-allowed opacity-75"
              />
              <p className="text-sm text-muted-foreground">Email cannot be changed</p>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="text-foreground font-semibold">
                Location <span className="text-destructive">*</span>
              </Label>
              <Input
                id="location"
                value={profileData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Enter your location (e.g., Tunis, Tunisia)"
                className="border-form-border focus:border-form-focus focus:ring-form-focus"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Mobile Phone */}
            <div className="space-y-2">
              <Label htmlFor="mobilePhone" className="text-foreground font-semibold">
                Mobile Phone
              </Label>
              <Input
                id="mobilePhone"
                type="tel"
                value={profileData.mobilePhone}
                onChange={(e) => handleInputChange('mobilePhone', e.target.value)}
                placeholder="Enter your mobile phone number"
                className="border-form-border focus:border-form-focus focus:ring-form-focus"
                disabled={isSubmitting}
              />
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio" className="text-foreground font-semibold">
                Bio
              </Label>
              <Textarea
                id="bio"
                value={profileData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell us about yourself and your experience..."
                className="border-form-border focus:border-form-focus focus:ring-form-focus min-h-[120px] resize-none"
                rows={5}
                disabled={isSubmitting}
              />
            </div>

            {/* Media Links Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Image className="h-5 w-5 text-ieee-blue" />
                <Label className="text-foreground font-semibold text-lg">
                  Media Links
                </Label>
              </div>
              
              {/* Logo URL */}
              <div className="space-y-2">
                <Label htmlFor="logoUrl" className="text-foreground font-semibold flex items-center gap-2">
                  <Link className="h-4 w-4" />
                  Student Branch Logo URL
                </Label>
                <Input
                  id="logoUrl"
                  type="url"
                  value={profileData.logoUrl}
                  onChange={(e) => handleInputChange('logoUrl', e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="border-form-border focus:border-form-focus focus:ring-form-focus"
                  disabled={isSubmitting}
                />
                {profileData.logoUrl && (
                  <div className="mt-2 p-3 bg-ieee-blue-light rounded-lg border border-ieee-blue-light">
                    <p className="text-sm text-muted-foreground mb-2">Logo Preview:</p>
                    <img 
                      src={profileData.logoUrl} 
                      alt="Student Branch Logo" 
                      className="max-h-16 max-w-32 object-contain rounded border border-form-border"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Banner URL */}
              <div className="space-y-2">
                <Label htmlFor="bannerUrl" className="text-foreground font-semibold flex items-center gap-2">
                  <Link className="h-4 w-4" />
                  Student Branch Banner URL
                </Label>
                <Input
                  id="bannerUrl"
                  type="url"
                  value={profileData.bannerUrl}
                  onChange={(e) => handleInputChange('bannerUrl', e.target.value)}
                  placeholder="https://example.com/banner.jpg"
                  className="border-form-border focus:border-form-focus focus:ring-form-focus"
                  disabled={isSubmitting}
                />
                {profileData.bannerUrl && (
                  <div className="mt-2 p-3 bg-ieee-blue-light rounded-lg border border-ieee-blue-light">
                    <p className="text-sm text-muted-foreground mb-2">Banner Preview:</p>
                    <img 
                      src={profileData.bannerUrl} 
                      alt="Student Branch Banner" 
                      className="max-h-24 w-full object-cover rounded border border-form-border"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Achievements Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-ieee-blue" />
                <Label className="text-foreground font-semibold text-lg">
                  Achievements
                </Label>
              </div>
              
              {/* Add New Achievement */}
              <div className="flex gap-2">
                <Input
                  value={newAchievement}
                  onChange={(e) => setNewAchievement(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add new achievement..."
                  className="border-form-border focus:border-form-focus focus:ring-form-focus"
                  disabled={isSubmitting}
                />
                <Button
                  onClick={addAchievement}
                  variant="outline"
                  size="default"
                  className="border-ieee-blue text-ieee-blue hover:bg-ieee-blue-light shrink-0"
                  disabled={isSubmitting}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>

              {/* Achievement List */}
              <div className="space-y-2">
                {profileData.achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex items-center justify-between p-3 bg-achievement-bg border border-achievement-border rounded-lg"
                  >
                    <span className="text-achievement-text font-medium">
                      {achievement.text}
                    </span>
                    <Button
                      onClick={() => removeAchievement(achievement.id)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Media Links */}
            <div className="space-y-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl shadow-lg">
                  <Link className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Social Media Links
                  </h3>
                  <p className="text-sm text-muted-foreground">Connect your social media profiles to expand your reach</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Facebook Link */}
                <div className="space-y-3">
                  <Label htmlFor="facebookLink" className="text-foreground font-bold flex items-center gap-3 text-lg">
                    <div className="p-2 bg-blue-600 rounded-xl shadow-md">
                      <div className="w-5 h-5 text-white text-sm font-bold flex items-center justify-center">f</div>
                    </div>
                    Facebook Page
                  </Label>
                  <div className="relative">
                    <Input
                      id="facebookLink"
                      type="url"
                      value={profileData.facebookLink}
                      onChange={(e) => handleInputChange('facebookLink', e.target.value)}
                      placeholder="https://facebook.com/yourpage"
                      className="border-2 border-blue-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl h-12 pl-4 pr-4 transition-all duration-200 hover:border-blue-300"
                      disabled={isSubmitting}
                    />
                    {profileData.facebookLink && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Instagram Link */}
                <div className="space-y-3">
                  <Label htmlFor="instagramLink" className="text-foreground font-bold flex items-center gap-3 text-lg">
                    <div className="p-2 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-xl shadow-md">
                      <div className="w-5 h-5 text-white text-sm font-bold flex items-center justify-center">IG</div>
                    </div>
                    Instagram Profile
                  </Label>
                  <div className="relative">
                    <Input
                      id="instagramLink"
                      type="url"
                      value={profileData.instagramLink}
                      onChange={(e) => handleInputChange('instagramLink', e.target.value)}
                      placeholder="https://instagram.com/yourprofile"
                      className="border-2 border-purple-200 focus:border-purple-500 focus:ring-purple-500/20 rounded-xl h-12 pl-4 pr-4 transition-all duration-200 hover:border-purple-300"
                      disabled={isSubmitting}
                    />
                    {profileData.instagramLink && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Website Link */}
                <div className="space-y-3">
                  <Label htmlFor="websiteLink" className="text-foreground font-bold flex items-center gap-3 text-lg">
                    <div className="p-2 bg-gradient-to-br from-gray-600 to-slate-700 rounded-xl shadow-md">
                      <div className="w-5 h-5 text-white text-sm font-bold flex items-center justify-center">W</div>
                    </div>
                    Website
                  </Label>
                  <div className="relative">
                    <Input
                      id="websiteLink"
                      type="url"
                      value={profileData.websiteLink}
                      onChange={(e) => handleInputChange('websiteLink', e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="border-2 border-gray-200 focus:border-gray-500 focus:ring-gray-500/20 rounded-xl h-12 pl-4 pr-4 transition-all duration-200 hover:border-gray-300"
                      disabled={isSubmitting}
                    />
                    {profileData.websiteLink && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-6 border-t border-form-border">
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 border-form-border hover:bg-muted"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 bg-ieee-blue hover:bg-ieee-blue-dark text-primary-foreground"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditProfileFormLive;
