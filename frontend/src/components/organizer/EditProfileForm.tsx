import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Plus, User, Award, Image, Link } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Achievement {
  id: string;
  text: string;
}

interface ProfileData {
  fullName: string;
  jobTitle: string;
  email: string;
  organization: string;
  bio: string;
  logoUrl: string;
  bannerUrl: string;
  achievements: Achievement[];
}

const ProfileEditor: React.FC = () => {
  const { toast } = useToast();
  const [newAchievement, setNewAchievement] = useState('');
  
  const [profileData, setProfileData] = useState<ProfileData>({
    fullName: 'Organizer User',
    jobTitle: '',
    email: 'organizer@example.com',
    organization: '',
    bio: '',
    logoUrl: '',
    bannerUrl: '',
    achievements: [
      { id: '1', text: 'Top Organizer 2024' },
      { id: '2', text: '100+ Events Milestone' },
      { id: '3', text: 'Community Impact Award' }
    ]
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
        description: "Your achievement has been added locally.",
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

  const handleSave = () => {
    toast({
      title: "Profile Updated",
      description: "Your profile changes have been saved locally.",
    });
  };

  const handleCancel = () => {
    // Reset to initial state or close modal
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
              Update your professional details. (Achievements are local only, not saved to backend)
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

            {/* Organization */}
            <div className="space-y-2">
              <Label htmlFor="organization" className="text-foreground font-semibold">
                Organization <span className="text-destructive">*</span>
              </Label>
              <Input
                id="organization"
                value={profileData.organization}
                onChange={(e) => handleInputChange('organization', e.target.value)}
                placeholder="Enter your organization"
                className="border-form-border focus:border-form-focus focus:ring-form-focus"
                required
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
                <span className="text-sm text-muted-foreground">(Local only)</span>
              </div>
              
              {/* Add New Achievement */}
              <div className="flex gap-2">
                <Input
                  value={newAchievement}
                  onChange={(e) => setNewAchievement(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add new achievement..."
                  className="border-form-border focus:border-form-focus focus:ring-form-focus"
                />
                <Button
                  onClick={addAchievement}
                  variant="outline"
                  size="default"
                  className="border-ieee-blue text-ieee-blue hover:bg-ieee-blue-light shrink-0"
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
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-6 border-t border-form-border">
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 border-form-border hover:bg-muted"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 bg-ieee-blue hover:bg-ieee-blue-dark text-primary-foreground"
              >
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfileEditor;