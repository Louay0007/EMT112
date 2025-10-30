import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit, Save, X, Loader2, MapPin, Mail, Globe, User, Camera, Briefcase, Award, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { type SpeakerProfile, speakerApi } from "@/services/speakerApi";

export default function SpeakerProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<SpeakerProfile | null>(null);
  const [imageError, setImageError] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch speaker profile
  const { data: speaker, isLoading, error } = useQuery({
    queryKey: ['speaker-profile'],
    queryFn: speakerApi.getProfile,
  });

  // Update speaker profile mutation
  const updateMutation = useMutation({
    mutationFn: (data: Partial<SpeakerProfile>) => {
      // Transform data to match backend expectations
      const payload: any = {
        name: data.name,
        title: data.title,
        organization: data.organization,
        location: data.location || '',
        email: data.email,
        website: data.website || '',
        photo: data.photo || '',
        bio: data.bio,
        expertise: data.expertise || [],
        topics: data.topics || [],
        achievements: data.achievements || [],
        awards: data.awards || [],
      };
      return speakerApi.updateProfile(payload);
    },
    onSuccess: (updatedSpeaker) => {
      queryClient.setQueryData(['speaker-profile'], updatedSpeaker);
      setIsEditing(false);
      setFormData(null);
      toast({
        title: "Profile Updated",
        description: "Your speaker profile has been successfully updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = () => {
    if (speaker) {
      setFormData({ ...speaker });
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(null);
  };

  const handleSave = async () => {
    if (!formData) return;

    // Validate required fields
    const requiredFields = ['name', 'title', 'organization', 'email', 'bio', 'expertise'];
    const missingFields = requiredFields.filter(field => {
      const value = formData[field as keyof SpeakerProfile];
      if (field === 'expertise') {
        return !Array.isArray(value) || value.length === 0;
      }
      return !value || (typeof value === 'string' && !value.trim());
    });

    if (missingFields.length > 0) {
      toast({
        title: "Validation Error",
        description: `Please fill in all required fields: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate(formData);
  };

  const handleFieldUpdate = (field: keyof SpeakerProfile, value: string | string[]) => {
    if (formData) {
      setFormData({
        ...formData,
        [field]: value,
      });
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleArrayFieldChange = (field: keyof SpeakerProfile, value: string) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item.length > 0);
    handleFieldUpdate(field, items);
  };

  const arrayToString = (array: string[] | undefined) => {
    return array?.join(', ') || '';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-ieee-blue" />
          <p className="text-muted-foreground">Loading speaker profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-destructive text-lg font-medium">Failed to load profile</div>
          <p className="text-muted-foreground">Please try again later</p>
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!speaker) return null;

  const currentData = formData || speaker;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">IEEE Speaker Profile</h1>
              <p className="text-muted-foreground mt-1">
                Manage your professional speaker information and expertise
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={updateMutation.isPending}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    className="bg-ieee-blue hover:bg-ieee-blue-dark"
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </>
              ) : (
                <Button onClick={handleEdit} className="bg-ieee-blue hover:bg-ieee-blue-dark">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card - Left Column (1/3) */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-profile border-border shadow-card">
              <CardHeader className="text-center pb-4">
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
                      <AvatarImage 
                        src={!imageError ? currentData.photo : undefined}
                        alt={`${currentData.name} profile photo`}
                        onError={handleImageError}
                      />
                      <AvatarFallback className="bg-ieee-blue text-white text-2xl font-semibold">
                        <User className="w-12 h-12" />
                        {currentData.name && getInitials(currentData.name)}
                      </AvatarFallback>
                    </Avatar>
                    
                    {isEditing && (
                      <div className="mt-3">
                        <Label htmlFor="photo" className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <Camera className="w-4 h-4" />
                          Photo URL
                        </Label>
                        <Input
                          id="photo"
                          type="url"
                          placeholder="https://example.com/photo.jpg"
                          value={currentData.photo || ""}
                          onChange={(e) => handleFieldUpdate("photo", e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="w-full space-y-4">
                      <div>
                        <Label htmlFor="name" className="text-sm font-medium">Name *</Label>
                        <Input
                          id="name"
                          placeholder="Full Name"
                          value={currentData.name}
                          onChange={(e) => handleFieldUpdate("name", e.target.value)}
                          className="mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="title" className="text-sm font-medium">Title *</Label>
                        <Input
                          id="title"
                          placeholder="Professional Title"
                          value={currentData.title}
                          onChange={(e) => handleFieldUpdate("title", e.target.value)}
                          className="mt-1"
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <h1 className="text-2xl font-bold text-foreground">{currentData.name}</h1>
                      <p className="text-lg text-ieee-blue font-medium">{currentData.title}</p>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="organization" className="text-sm font-medium">Organization *</Label>
                      <Input
                        id="organization"
                        placeholder="Organization Name"
                        value={currentData.organization}
                        onChange={(e) => handleFieldUpdate("organization", e.target.value)}
                        className="mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="location" className="text-sm font-medium">Location</Label>
                      <Input
                        id="location"
                        placeholder="City, State, Country"
                        value={currentData.location || ""}
                        onChange={(e) => handleFieldUpdate("location", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="email@example.com"
                        value={currentData.email}
                        onChange={(e) => handleFieldUpdate("email", e.target.value)}
                        className="mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="website" className="text-sm font-medium">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        placeholder="https://example.com"
                        value={currentData.website || ""}
                        onChange={(e) => handleFieldUpdate("website", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-foreground">
                      <User className="w-4 h-4 text-ieee-blue flex-shrink-0" />
                      <span className="font-medium">{currentData.organization}</span>
                    </div>
                    
                    {currentData.location && (
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <MapPin className="w-4 h-4 text-ieee-blue flex-shrink-0" />
                        <span>{currentData.location}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Mail className="w-4 h-4 text-ieee-blue flex-shrink-0" />
                      <a 
                        href={`mailto:${currentData.email}`}
                        className="text-ieee-blue hover:text-ieee-blue-dark transition-colors underline"
                      >
                        {currentData.email}
                      </a>
                    </div>
                    
                    {currentData.website && (
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <Globe className="w-4 h-4 text-ieee-blue flex-shrink-0" />
                        <a 
                          href={currentData.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ieee-blue hover:text-ieee-blue-dark transition-colors underline"
                        >
                          {currentData.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Details Section - Right Column (2/3) */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Professional Bio */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Briefcase className="w-5 h-5 text-ieee-blue" />
                    Professional Bio
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div>
                      <Label htmlFor="bio" className="text-sm font-medium">Bio *</Label>
                      <Textarea
                        id="bio"
                        placeholder="Enter your professional biography..."
                        value={currentData.bio}
                        onChange={(e) => handleFieldUpdate("bio", e.target.value)}
                        className="mt-1 min-h-32 resize-none"
                        required
                      />
                    </div>
                  ) : (
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {currentData.bio}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Expertise */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Target className="w-5 h-5 text-ieee-blue" />
                    Areas of Expertise
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div>
                      <Label htmlFor="expertise" className="text-sm font-medium">Expertise *</Label>
                      <Input
                        id="expertise"
                        placeholder="Enter expertise areas separated by commas"
                        value={arrayToString(currentData.expertise)}
                        onChange={(e) => handleArrayFieldChange("expertise", e.target.value)}
                        className="mt-1"
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Separate multiple items with commas
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {currentData.expertise.map((skill, index) => (
                        <Badge 
                          key={index} 
                          variant="secondary"
                          className="bg-ieee-blue-light text-ieee-blue-dark border-ieee-blue-light hover:bg-ieee-blue-soft transition-colors"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Speaking Topics */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Target className="w-5 h-5 text-ieee-blue" />
                    Speaking Topics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div>
                      <Label htmlFor="topics" className="text-sm font-medium">Speaking Topics</Label>
                      <Input
                        id="topics"
                        placeholder="Enter speaking topics separated by commas"
                        value={arrayToString(currentData.topics)}
                        onChange={(e) => handleArrayFieldChange("topics", e.target.value)}
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Separate multiple topics with commas
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {currentData.topics && currentData.topics.length > 0 ? (
                        currentData.topics.map((topic, index) => (
                          <div 
                            key={index}
                            className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border border-muted"
                          >
                            <div className="w-2 h-2 bg-ieee-blue rounded-full mt-2 flex-shrink-0" />
                            <span className="text-foreground font-medium">{topic}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground italic">No speaking topics specified</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Achievements */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Award className="w-5 h-5 text-ieee-blue" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div>
                      <Label htmlFor="achievements" className="text-sm font-medium">Achievements</Label>
                      <Input
                        id="achievements"
                        placeholder="Enter achievements separated by commas"
                        value={arrayToString(currentData.achievements)}
                        onChange={(e) => handleArrayFieldChange("achievements", e.target.value)}
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Separate multiple achievements with commas
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {currentData.achievements && currentData.achievements.length > 0 ? (
                        currentData.achievements.map((achievement, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-1.5 h-1.5 bg-ieee-blue rounded-full mt-2.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{achievement}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground italic">No achievements specified</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Awards */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Trophy className="w-5 h-5 text-ieee-blue" />
                    Awards & Recognition
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div>
                      <Label htmlFor="awards" className="text-sm font-medium">Awards</Label>
                      <Input
                        id="awards"
                        placeholder="Enter awards separated by commas"
                        value={arrayToString(currentData.awards)}
                        onChange={(e) => handleArrayFieldChange("awards", e.target.value)}
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Separate multiple awards with commas
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {currentData.awards && currentData.awards.length > 0 ? (
                        currentData.awards.map((award, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <Trophy className="w-4 h-4 text-ieee-blue mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{award}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground italic">No awards specified</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}