import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stepper } from "@/components/ui/stepper";
import { Plus, Trash2, Calendar, MapPin, Users, Tag, Image, Link, Clock, Trophy, DollarSign, Loader2, Plus as PlusIcon, UserPlus, X, Mail, Globe, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import organizerApi, { OrganizerEvent } from "@/services/organizerApi";
import { ImageUpload } from "@/components/shared/ImageUpload";

// Removed AgendaItem and AgendaDay interfaces - now using programImageUrl

interface Sponsor {
  name: string;
  tier: string;
  logoUrl: string;
}

interface Speaker {
  name: string;
  photo: string;
  title: string;
  bio: string;
  isManual?: boolean; // Flag to distinguish manual speakers from registered ones
}

interface EventFormData {
  // Basic Information
  title: string;
  description: string;
  date: string;
  location: string;
  locationLink: string;
  capacity: number;
  status: string;
  category: string;
  type: string;
  eventTag: string;
  
  // Media and Links
  bannerUrl: string;
  logoUrl: string;
  facebookLink: string;
  websiteLink: string;
  
  // Program
  programImageUrl: string;
  
  // Sponsors
  sponsors: Sponsor[];
  
  // Speakers
  speakers: Speaker[];
  
  // Other fields
  priceAmount: number;
  priceCurrency: string;
  isFree: boolean;
}

const initialFormData: EventFormData = {
  title: "",
  description: "",
  date: "",
  location: "",
  locationLink: "",
  capacity: 0,
  status: "DRAFT",
  category: "",
  type: "NORMAL",
  eventTag: "",
  bannerUrl: "",
  logoUrl: "",
  facebookLink: "",
  websiteLink: "",
  programImageUrl: "",
  sponsors: [],
  speakers: [],
  priceAmount: 0,
  priceCurrency: "Dt",
  isFree: true,
};

const steps = [
  { id: "basic", title: "Basic Info", description: "Event details & location" },
  { id: "media", title: "Media", description: "Images & URLs" },
  { id: "agenda", title: "Agenda", description: "Schedule items" },
  { id: "speakers", title: "Speakers", description: "Event speakers" },
  { id: "sponsors", title: "Sponsors", description: "Partnership details" },
  { id: "collaborators", title: "Collaborators", description: "Invite co-organizers" },
  { id: "pricing", title: "Pricing", description: "Cost & ratings" },
];

const statusOptions = ["DRAFT", "PUBLISHED", "CANCELLED"];
const categoryOptions = ["CS", "RAS", "IAS", "WIE", "PES", "COMM"];
const typeOptions = ["CONGRESS", "CONFERENCE", "HACKATHON", "NORMAL", "ONLINE"];
const sponsorTiers = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"];

interface CreateEventFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEventCreated?: (event: OrganizerEvent) => void;
}

export const CreateEventForm: React.FC<CreateEventFormProps> = ({
  open,
  onOpenChange,
  onEventCreated,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<EventFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  
  // Collaborator invitation state
  const [collaborators, setCollaborators] = useState<string[]>([]);
  const [collaboratorEmail, setCollaboratorEmail] = useState('');
  const [collaboratorMessage, setCollaboratorMessage] = useState('');

  const updateFormData = (field: keyof EventFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Collaborator management functions
  const addCollaborator = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!collaboratorEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }
    if (!emailRegex.test(collaboratorEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (collaborators.includes(collaboratorEmail)) {
      toast.error('This email has already been added');
      return;
    }
    setCollaborators(prev => [...prev, collaboratorEmail]);
    setCollaboratorEmail('');
    toast.success('Collaborator added');
  };

  const removeCollaborator = (email: string) => {
    setCollaborators(prev => prev.filter(e => e !== email));
  };

  // No conversion needed - we'll store the regular Google Maps URL
  const validateMapsUrl = (url: string): boolean => {
    if (!url.trim()) return true; // Empty is OK (optional field)

    try {
      // Check if it's a valid Google Maps URL
      const isGoogleMaps = url.includes('maps.google.com') ||
                          url.includes('google.com/maps') ||
                          url.includes('goo.gl/maps');

      if (!isGoogleMaps) {
        toast.error('Please enter a valid Google Maps URL');
        return false;
      }

      return true;
    } catch (error) {
      toast.error('Invalid URL format');
      return false;
    }
  };

  // Program image handling functions removed - now using simple URL input



  const addSponsor = () => {
    setFormData(prev => ({
      ...prev,
      sponsors: [...prev.sponsors, { name: "", tier: "Bronze", logoUrl: "" }]
    }));
  };

  const updateSponsor = (index: number, field: keyof Sponsor, value: string) => {
    setFormData(prev => ({
      ...prev,
      sponsors: prev.sponsors.map((sponsor, i) => 
        i === index ? { ...sponsor, [field]: value } : sponsor
      )
    }));
  };

  const removeSponsor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      sponsors: prev.sponsors.filter((_, i) => i !== index)
    }));
  };

  const addSpeaker = () => {
    setFormData(prev => ({
      ...prev,
      speakers: [...prev.speakers, { name: "", photo: "", title: "", bio: "", isManual: true }]
    }));
  };

  const updateSpeaker = (index: number, field: keyof Speaker, value: string) => {
    setFormData(prev => ({
      ...prev,
      speakers: prev.speakers.map((speaker, i) => 
        i === index ? { ...speaker, [field]: value } : speaker
      )
    }));
  };

  const removeSpeaker = (index: number) => {
    setFormData(prev => ({
      ...prev,
      speakers: prev.speakers.filter((_, i) => i !== index)
    }));
  };

  const scrollToTop = () => {
    // Scroll the content area to top when changing steps
    const scrollableArea = document.querySelector('.dialog-scroll-area');
    if (scrollableArea) {
      scrollableArea.scrollTop = 0;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      setTimeout(scrollToTop, 100); // Delay to ensure content is rendered
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setTimeout(scrollToTop, 100);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Validate date before submission
      if (!formData.date || formData.date.trim() === '') {
        toast.error('Please select a valid event date');
        setLoading(false);
        return;
      }

      const eventDate = new Date(formData.date);
      if (isNaN(eventDate.getTime())) {
        toast.error('Please select a valid event date');
        setLoading(false);
        return;
      }

      // Transform form data to API format
      // Remove isManual property from speakers as it's not expected by backend
      const eventData = {
        ...formData,
        speakers: formData.speakers.map(({ isManual, ...speaker }) => speaker),
        date: eventDate.toISOString(),
      };

      const createdEvent = await organizerApi.createEvent(eventData);

      // Send collaborator invitations if any
      if (collaborators.length > 0) {
        try {
          await organizerApi.inviteCollaborators(createdEvent._id, {
            emails: collaborators,
            message: collaboratorMessage || undefined,
          });
          toast.success(`Event created and ${collaborators.length} invitation(s) sent!`);
        } catch (inviteError) {
          console.error('Error sending invitations:', inviteError);
          toast.warning('Event created but failed to send some invitations');
        }
      } else {
        toast.success('Event created successfully!');
      }

      onEventCreated?.(createdEvent);
      onOpenChange(false);
      setCurrentStep(1);
      setFormData(initialFormData);
      setCollaborators([]);
      setCollaboratorEmail('');
      setCollaboratorMessage('');
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="flex items-center gap-2 font-semibold text-gray-900">
                  <Tag className="w-4 h-4" />
                  Event Title *
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateFormData("title", e.target.value)}
                  placeholder="Enter event title"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date" className="flex items-center gap-2 font-semibold text-gray-900">
                  <Calendar className="w-4 h-4" />
                  Date *
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => updateFormData("date", e.target.value)}
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-semibold text-gray-900">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => updateFormData("description", e.target.value)}
                placeholder="Describe your event..."
                rows={4}
                className="bg-white border-border focus:border-primary resize-none text-[#00629B] placeholder:text-gray-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location" className="flex items-center gap-2 font-semibold text-gray-900">
                  <MapPin className="w-4 h-4" />
                  Location *
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => updateFormData("location", e.target.value)}
                  placeholder="Event location"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity" className="flex items-center gap-2 font-semibold text-gray-900">
                  <Users className="w-4 h-4" />
                  Capacity *
                </Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => updateFormData("capacity", parseInt(e.target.value) || 0)}
                  placeholder="Maximum attendees"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="locationLink" className="flex items-center gap-2 font-semibold text-gray-900">
                <Globe className="w-4 h-4" />
                Location Map Link (Optional)
              </Label>
              <Input
                id="locationLink"
                value={formData.locationLink}
                onChange={(e) => updateFormData("locationLink", e.target.value)}
                onBlur={(e) => validateMapsUrl(e.target.value)}
                placeholder="Paste Google Maps URL (e.g., https://maps.google.com/maps?q=...)"
                className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
              />
              <p className="text-xs text-gray-500">Paste a Google Maps URL. The link will be displayed on the event page for users to view.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status" className="font-semibold text-gray-900">Status *</Label>
                <Select value={formData.status} onValueChange={(value) => updateFormData("status", value)}>
                  <SelectTrigger className="bg-white border-border text-[#00629B]">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category" className="font-semibold text-gray-900">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => updateFormData("category", value)}>
                  <SelectTrigger className="bg-white border-border text-[#00629B]">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="type" className="font-semibold text-gray-900">Type *</Label>
                <Select value={formData.type} onValueChange={(value) => updateFormData("type", value)}>
                  <SelectTrigger className="bg-white border-border text-[#00629B]">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventTag" className="font-semibold text-gray-900">Event Tag (Optional)</Label>
              <Input
                id="eventTag"
                value={formData.eventTag}
                onChange={(e) => updateFormData("eventTag", e.target.value)}
                placeholder="e.g., #AI2024"
                className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4 sm:space-y-6">
            {/* Images Section */}
            <Card className="border-2 border-gray-200 shadow-sm">
              <CardHeader className="bg-gray-50 border-b-2 border-gray-200">
                <CardTitle className="text-base sm:text-lg font-bold text-blue-900 flex items-center gap-2">
                  <Image className="w-4 h-4 sm:w-5 sm:h-5" />
                  Event Images
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Event Banner</h3>
                  <ImageUpload
                    currentImage={formData.bannerUrl}
                    onImageChange={(url) => updateFormData("bannerUrl", url)}
                    uploadType="event-banner"
                    label=""
                    aspectRatio="16/9"
                    height="h-48 sm:h-56"
                    maxSizeMB={10}
                  />
                  <p className="text-xs text-gray-500 mt-2">Recommended: 1920x1080px (16:9 ratio)</p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Event Logo</h3>
                  <div className="max-w-xs">
                    <ImageUpload
                      currentImage={formData.logoUrl}
                      onImageChange={(url) => updateFormData("logoUrl", url)}
                      uploadType="event-logo"
                      label=""
                      aspectRatio="1/1"
                      height="h-40 sm:h-48"
                      maxSizeMB={5}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Recommended: 512x512px (1:1 ratio)</p>
                </div>
              </CardContent>
            </Card>

            {/* Links Section */}
            <Card className="border-2 border-gray-200 shadow-sm">
              <CardHeader className="bg-gray-50 border-b-2 border-gray-200">
                <CardTitle className="text-base sm:text-lg font-bold text-blue-900 flex items-center gap-2">
                  <Link className="w-4 h-4 sm:w-5 sm:h-5" />
                  Event Links
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="websiteLink" className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Globe className="w-4 h-4 text-blue-900" />
                    Website Link
                  </Label>
                  <Input
                    id="websiteLink"
                    value={formData.websiteLink}
                    onChange={(e) => updateFormData("websiteLink", e.target.value)}
                    placeholder="https://example.com"
                    className="bg-white border-2 border-gray-300 focus:border-blue-900 text-gray-900 placeholder:text-gray-400 h-10 sm:h-11 text-sm sm:text-base"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facebookLink" className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <ExternalLink className="w-4 h-4 text-blue-900" />
                    Facebook Event Link
                  </Label>
                  <Input
                    id="facebookLink"
                    value={formData.facebookLink}
                    onChange={(e) => updateFormData("facebookLink", e.target.value)}
                    placeholder="https://facebook.com/event"
                    className="bg-white border-2 border-gray-300 focus:border-blue-900 text-gray-900 placeholder:text-gray-400 h-10 sm:h-11 text-sm sm:text-base"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Image className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">Event Agenda</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Upload or provide a link to your event program image that shows all the day programs.
            </p>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="programImageUrl" className="font-semibold text-gray-900">Program Image URL</Label>
                <Input
                  id="programImageUrl"
                  type="url"
                  value={formData.programImageUrl}
                  onChange={(e) => updateFormData("programImageUrl", e.target.value)}
                  placeholder="https://example.com/program-image.jpg"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                />
              </div>
              
              {formData.programImageUrl && (
                <div className="space-y-2">
                  <Label>Program Preview</Label>
                  <div className="border border-border rounded-lg p-4 bg-white">
                    <img
                      src={formData.programImageUrl}
                      alt="Event Program"
                      className="w-full h-auto max-h-96 object-contain rounded-lg"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <div className="hidden text-center py-8 text-muted-foreground">
                      <Image className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Unable to load program image</p>
                      <p className="text-sm">Please check the URL and try again</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Users className="w-5 h-5" />
                Event Speakers
              </h3>
              <Button onClick={addSpeaker} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Speaker
              </Button>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-900 p-4 rounded-r-lg">
              <p className="text-sm text-gray-800 leading-relaxed">
                <span className="font-semibold text-blue-900">Note:</span> If the speaker is not registered on the platform, you can add them manually here. 
                If the speaker is already registered, you must send a speaker request through the organizer's speaker request system.
              </p>
            </div>

            {formData.speakers.length === 0 ? (
              <Card className="bg-muted/30 border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Users className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-center">
                    No speakers yet. Click "Add Speaker" to get started.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {formData.speakers.map((speaker, index) => (
                  <Card key={index} className="bg-card border-border">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-name-${index}`}>Speaker Name</Label>
                            <Input
                              id={`speaker-name-${index}`}
                              value={speaker.name}
                              onChange={(e) => updateSpeaker(index, "name", e.target.value)}
                              placeholder="Speaker Name"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-title-${index}`}>Title/Role</Label>
                            <Input
                              id={`speaker-title-${index}`}
                              value={speaker.title}
                              onChange={(e) => updateSpeaker(index, "title", e.target.value)}
                              placeholder="e.g., CEO, Professor, Expert"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-photo-${index}`}>Photo URL</Label>
                            <Input
                              id={`speaker-photo-${index}`}
                              value={speaker.photo}
                              onChange={(e) => updateSpeaker(index, "photo", e.target.value)}
                              placeholder="https://example.com/photo.jpg"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-bio-${index}`}>Bio</Label>
                            <Textarea
                              id={`speaker-bio-${index}`}
                              value={speaker.bio}
                              onChange={(e) => updateSpeaker(index, "bio", e.target.value)}
                              placeholder="Brief description of the speaker..."
                              rows={3}
                              className="bg-white border-border focus:border-primary resize-none text-[#00629B] placeholder:text-gray-500"
                            />
                          </div>
                        </div>
                        <Button
                          onClick={() => removeSpeaker(index)}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Event Sponsors
              </h3>
              <Button onClick={addSponsor} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Sponsor
              </Button>
            </div>

            {formData.sponsors.length === 0 ? (
              <Card className="bg-muted/30 border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Trophy className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-center">
                    No sponsors yet. Click "Add Sponsor" to get started.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {formData.sponsors.map((sponsor, index) => (
                  <Card key={index} className="bg-card border-border">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor={`sponsor-name-${index}`}>Sponsor Name</Label>
                            <Input
                              id={`sponsor-name-${index}`}
                              value={sponsor.name}
                              onChange={(e) => updateSponsor(index, "name", e.target.value)}
                              placeholder="Company Name"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`sponsor-tier-${index}`}>Tier</Label>
                            <Select 
                              value={sponsor.tier} 
                              onValueChange={(value) => updateSponsor(index, "tier", value)}
                            >
                              <SelectTrigger className="bg-white border-border text-[#00629B]">
                                <SelectValue placeholder="Select tier" />
                              </SelectTrigger>
                              <SelectContent>
                                {sponsorTiers.map((tier) => (
                                  <SelectItem key={tier} value={tier}>{tier}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`sponsor-logo-${index}`}>Logo URL</Label>
                            <Input
                              id={`sponsor-logo-${index}`}
                              value={sponsor.logoUrl}
                              onChange={(e) => updateSponsor(index, "logoUrl", e.target.value)}
                              placeholder="https://logo.com/logo.png"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                            />
                          </div>
                        </div>
                        <Button
                          onClick={() => removeSponsor(index)}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Invite Collaborators (Optional)</h3>
            </div>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-4">
                <p className="text-sm text-gray-700 mb-4">
                  Invite other organizers to help manage this event. They will receive an email invitation 
                  and can accept or decline from their dashboard.
                </p>
                <div className="flex items-center gap-2 text-sm text-blue-700">
                  <Mail className="w-4 h-4" />
                  <span>Invitations will be sent after the event is created</span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    type="email"
                    placeholder="Enter organizer email address"
                    value={collaboratorEmail}
                    onChange={(e) => setCollaboratorEmail(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCollaborator();
                      }
                    }}
                    className="bg-white border-border focus:border-primary"
                  />
                </div>
                <Button 
                  type="button" 
                  onClick={addCollaborator}
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-white"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>

              {collaborators.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Invited Collaborators ({collaborators.length})
                  </Label>
                  <div className="space-y-2">
                    {collaborators.map((email, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 hover:border-primary transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">{email}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCollaborator(email)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="collaborator-message" className="text-sm font-medium">
                  Personal Message (Optional)
                </Label>
                <Textarea
                  id="collaborator-message"
                  placeholder="Add a personal message to your invitation..."
                  value={collaboratorMessage}
                  onChange={(e) => setCollaboratorMessage(e.target.value)}
                  rows={3}
                  className="bg-white border-border focus:border-primary resize-none"
                />
                <p className="text-xs text-gray-500">
                  This message will be included in the email invitation
                </p>
              </div>
            </div>
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5" />
              <h3 className="text-lg font-semibold">Pricing & Details</h3>
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-base">Event Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isFree"
                    checked={formData.isFree}
                    onCheckedChange={(checked) => updateFormData("isFree", checked)}
                  />
                  <Label htmlFor="isFree">This is a free event</Label>
                </div>

                {!formData.isFree && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="priceAmount">Price Amount</Label>
                      <Input
                        id="priceAmount"
                        type="number"
                        value={formData.priceAmount}
                        onChange={(e) => updateFormData("priceAmount", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priceCurrency">Currency</Label>
                      <Input
                        id="priceCurrency"
                        value={formData.priceCurrency}
                        onChange={(e) => updateFormData("priceCurrency", e.target.value)}
                        placeholder="Dt"
                        className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>


          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-screen sm:w-full max-w-none sm:max-w-4xl h-[95vh] flex flex-col overflow-hidden border-2 border-gray-200 left-0 sm:left-[50%] translate-x-0 sm:translate-x-[-50%] bg-white">
        {/* Fixed Header */}
        <DialogHeader className="pb-2 sm:pb-4 border-b-2 border-gray-200 flex-shrink-0 px-2 sm:px-6 bg-white">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-blue-900 rounded-lg">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <DialogTitle className="text-base sm:text-xl font-bold text-blue-900">
              Create New Event
            </DialogTitle>
          </div>
          <div className="mt-4">
            <Stepper steps={steps} currentStep={currentStep} />
          </div>
        </DialogHeader>

        {/* Scrollable Content Area */}
        <div className="dialog-scroll-area flex-1 overflow-y-auto overflow-x-hidden px-2 sm:px-6 py-3 sm:py-6 min-h-0 scroll-smooth">
          <div className="pr-1 sm:pr-2">
            {renderStepContent()}
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pt-2 sm:pt-4 border-t-2 border-gray-200 flex-shrink-0 px-2 sm:px-6 gap-2 sm:gap-0 bg-gray-50">
          <Button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            variant="outline"
            className="bg-white hover:bg-gray-100 text-gray-700 border-2 border-gray-300 hover:border-gray-400 h-8 sm:h-11 text-xs sm:text-base font-semibold"
          >
            Previous
          </Button>
          
          <div className="flex gap-1 sm:gap-2">
            <Button
              onClick={() => onOpenChange(false)}
              variant="outline"
              className="text-gray-700 hover:bg-gray-100 border-2 border-gray-300 h-8 sm:h-11 text-xs sm:text-base flex-1 sm:flex-none font-semibold"
            >
              Cancel
            </Button>
            
            {currentStep === steps.length ? (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-blue-900 text-white hover:bg-blue-800 transition-all duration-300 font-bold h-8 sm:h-11 text-xs sm:text-base flex-1 sm:flex-none active:scale-95"
              >
                {loading ? <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin mr-1 sm:mr-2" /> : <PlusIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />}
                Create Event
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="bg-blue-900 text-white hover:bg-blue-800 transition-all duration-300 font-bold h-8 sm:h-11 text-xs sm:text-base flex-1 sm:flex-none active:scale-95"
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
