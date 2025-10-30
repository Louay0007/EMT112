import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stepper } from "@/components/ui/stepper";
import { Plus, Trash2, Calendar, MapPin, Users, Tag, Image, Link, Clock, Trophy, DollarSign, Loader2, Plus as PlusIcon, User, Globe, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { adminApi, AdminEvent, AdminUser } from "@/services/adminApi";
import { ImageUpload } from "@/components/shared/ImageUpload";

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
}

type EventFormData = Omit<AdminEvent, '_id' | 'id' | 'createdAt' | 'updatedAt' | 'slug' | 'popularityScore' | 'organizersCount' | 'registrationsCount' | 'speakersCount' | 'resources' | 'pageContent' | 'pageSettings'>;

const initialFormData: EventFormData = {
  title: "",
  description: "",
  date: "",
  location: "",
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
  organizerIds: [],
};

const steps = [
  { id: "basic", title: "Basic Info", description: "Event details" },
  { id: "media", title: "Media & Links", description: "Images & URLs" },
  { id: "agenda", title: "Agenda", description: "Schedule items" },
  { id: "speakers", title: "Speakers", description: "Event speakers" },
  { id: "sponsors", title: "Sponsors", description: "Partnership details" },
  { id: "pricing", title: "Pricing", description: "Cost & ratings" },
];

const statusOptions = ["DRAFT", "PUBLISHED", "CANCELLED"];
const categoryOptions = ["CS", "RAS", "IAS", "WIE", "PES", "COMM"];
const typeOptions = ["CONGRESS", "CONFERENCE", "HACKATHON", "NORMAL", "ONLINE"];
const sponsorTiers = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"];

interface CreateEventFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEventCreated?: (event: AdminEvent) => void;
  editingEvent?: AdminEvent | null;
  onEventUpdated?: (eventData: EventFormData) => Promise<void>;
}

export const CreateEventForm: React.FC<CreateEventFormProps> = ({
  open,
  onOpenChange,
  onEventCreated,
  editingEvent,
  onEventUpdated,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<EventFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [organizers, setOrganizers] = useState<AdminUser[]>([]);
  const [organizersLoading, setOrganizersLoading] = useState(false);
  const isEditing = !!editingEvent;

  // Load organizers when component mounts
  useEffect(() => {
    const loadOrganizers = async () => {
      setOrganizersLoading(true);
      try {
        const organizersData = await adminApi.getOrganizers();
        setOrganizers(organizersData);
      } catch (error) {
        console.error('Failed to load organizers:', error);
        toast.error('Failed to load organizers');
      } finally {
        setOrganizersLoading(false);
      }
    };

    if (open) {
      loadOrganizers();
    }
  }, [open]);

  // Populate form when editing
  useEffect(() => {
    if (editingEvent && open) {
      setFormData({
        title: editingEvent.title || '',
        description: editingEvent.description || '',
        date: editingEvent.date ? new Date(editingEvent.date).toISOString().split('T')[0] : '',
        location: editingEvent.location || '',
        capacity: editingEvent.capacity || 0,
        status: editingEvent.status || 'DRAFT',
        category: editingEvent.category || '',
        type: editingEvent.type || 'NORMAL',
        eventTag: editingEvent.eventTag || '',
        bannerUrl: editingEvent.bannerUrl || '',
        logoUrl: editingEvent.logoUrl || '',
        facebookLink: editingEvent.facebookLink || '',
        websiteLink: editingEvent.websiteLink || '',
        programImageUrl: editingEvent.programImageUrl || '',
        priceAmount: editingEvent.priceAmount || 0,
        priceCurrency: editingEvent.priceCurrency || 'Dt',
        isFree: editingEvent.isFree || false,
        organizerIds: (editingEvent.organizerIds || []).map(id =>
          typeof id === 'string' ? id : (id as any)._id || (id as any).id || id
        ),
        sponsors: (editingEvent.sponsors as any[])?.map(s => ({
          name: s.name || '',
          tier: s.tier || 'Bronze',
          logoUrl: s.logoUrl || ''
        })) || [],
        speakers: (editingEvent.speakers as any[])?.map(s => ({
          name: s.name || '',
          photo: s.photo || '',
          title: s.title || '',
          bio: s.bio || ''
        })) || [],
      });
      setCurrentStep(1);
    } else if (!editingEvent && open) {
      setFormData(initialFormData);
      setCurrentStep(1);
    }
  }, [editingEvent, open]);

  const updateFormData = (field: keyof EventFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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
      speakers: [...prev.speakers, { name: "", photo: "", title: "", bio: "" }]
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
    const contentElement = document.querySelector('[data-dialog-content]') as HTMLElement;
    if (contentElement) {
      contentElement.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      // Scroll to top when moving to next step
      setTimeout(scrollToTop, 150);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      // Scroll to top when moving to previous step
      setTimeout(scrollToTop, 150);
    }
  };

  const handleSubmit = async () => {
    // Validate that organizer is selected
    if (!formData.organizerIds || formData.organizerIds.length === 0) {
      toast.error('Please select an organizer for the event');
      setCurrentStep(1); // Go back to basic info step
      return;
    }

    setLoading(true);
    try {
      // Transform form data to API format
      const eventData = {
        ...formData,
        date: new Date(formData.date).toISOString(),
      };

      if (isEditing && editingEvent) {
        // Update existing event
        const updatedEvent = await adminApi.updateEvent(editingEvent.id || editingEvent._id, eventData);
        toast.success('Event updated successfully!');
        onEventUpdated?.(formData);
        onOpenChange(false);
      } else {
        // Create new event
        const createdEvent = await adminApi.createEvent(eventData);
        toast.success('Event created successfully!');
        onEventCreated?.(createdEvent);
        onOpenChange(false);
        setCurrentStep(1);
        setFormData(initialFormData);
      }
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} event:`, error);
      toast.error(`Failed to ${isEditing ? 'update' : 'create'} event`);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-3 sm:space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="title" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-900">
                  <Tag className="w-3 h-3 sm:w-4 sm:h-4" />
                  Event Title *
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateFormData("title", e.target.value)}
                  placeholder="Enter event title"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="date" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-900">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                  Date *
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => updateFormData("date", e.target.value)}
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="description" className="text-xs sm:text-base font-semibold text-gray-900">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => updateFormData("description", e.target.value)}
                placeholder="Describe your event..."
                rows={2}
                className="bg-white border-border focus:border-primary resize-none text-[#00629B] placeholder:text-gray-500 text-xs sm:text-base"
              />
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="location" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-900">
                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                  Location *
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => updateFormData("location", e.target.value)}
                  placeholder="Event location"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="capacity" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-900">
                  <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                  Capacity *
                </Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => updateFormData("capacity", parseInt(e.target.value) || 0)}
                  placeholder="Maximum attendees"
                  className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="status" className="text-xs sm:text-base font-semibold text-gray-900">Status *</Label>
                <Select value={formData.status} onValueChange={(value) => updateFormData("status", value)}>
                  <SelectTrigger className="bg-white border-border text-[#00629B] h-8 sm:h-11 text-sm sm:text-base">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="category" className="text-xs sm:text-base font-semibold text-gray-900">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => updateFormData("category", value)}>
                  <SelectTrigger className="bg-white border-border text-[#00629B] h-8 sm:h-11 text-sm sm:text-base">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="type" className="text-xs sm:text-base font-semibold text-gray-900">Type *</Label>
                <Select value={formData.type} onValueChange={(value) => updateFormData("type", value)}>
                  <SelectTrigger className="bg-white border-border text-[#00629B] h-8 sm:h-11 text-sm sm:text-base">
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

            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="eventTag" className="text-xs sm:text-base font-semibold text-gray-900">Event Tag (Optional)</Label>
              <Input
                id="eventTag"
                value={formData.eventTag}
                onChange={(e) => updateFormData("eventTag", e.target.value)}
                placeholder="e.g., #AI2024"
                className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
              />
            </div>

            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="organizer" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-base font-semibold text-gray-900">
                <User className="w-3 h-3 sm:w-4 sm:h-4" />
                Organizer *
              </Label>
              <Select
                value={formData.organizerIds[0] || ""}
                onValueChange={(value) => updateFormData("organizerIds", [value])}
                disabled={organizersLoading}
              >
                <SelectTrigger className="bg-white border-border text-[#00629B] h-8 sm:h-11 text-sm sm:text-base">
                  <SelectValue placeholder={organizersLoading ? "Loading..." : "Select organizer"} />
                </SelectTrigger>
                <SelectContent>
                  {organizers.map((organizer) => (
                    <SelectItem key={organizer._id} value={organizer._id}>
                      {organizer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {organizersLoading && (
                <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
                  <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                  Loading...
                </div>
              )}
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
          <div className="space-y-3 sm:space-y-6">
            <div className="flex items-center gap-1 sm:gap-2">
              <Image className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <h3 className="text-base sm:text-lg font-semibold">Event Agenda</h3>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Upload your event program image that shows all the day programs.
            </p>

            <ImageUpload
              currentImage={formData.programImageUrl}
              onImageChange={(url) => updateFormData("programImageUrl", url)}
              uploadType="event-program"
              label="Program/Agenda Image"
              aspectRatio="4/3"
              height="h-56"
              maxSizeMB={10}
            />
          </div>
        );

      case 4:
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Users className="w-5 h-5" />
                Event Speakers
              </h3>
              <Button onClick={addSpeaker} variant="outline" size="sm" className="w-full sm:w-auto">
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
                      <div className="flex flex-col gap-4">
                        <div className="flex-1 space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-name-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Speaker Name</Label>
                            <Input
                              id={`speaker-name-${index}`}
                              value={speaker.name}
                              onChange={(e) => updateSpeaker(index, "name", e.target.value)}
                              placeholder="Speaker Name"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-10 sm:h-11"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-title-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Title/Role</Label>
                            <Input
                              id={`speaker-title-${index}`}
                              value={speaker.title}
                              onChange={(e) => updateSpeaker(index, "title", e.target.value)}
                              placeholder="e.g., CEO, Professor, Expert"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-10 sm:h-11"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-photo-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Photo URL</Label>
                            <Input
                              id={`speaker-photo-${index}`}
                              value={speaker.photo}
                              onChange={(e) => updateSpeaker(index, "photo", e.target.value)}
                              placeholder="https://example.com/photo.jpg"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-10 sm:h-11"
                            />
                            {speaker.photo && (
                              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                <img
                                  src={speaker.photo}
                                  alt="Preview"
                                  className="w-12 h-12 object-cover rounded border border-border"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const parent = e.currentTarget.parentElement;
                                    if (parent) parent.innerHTML = '<span class="text-red-500">Invalid image URL</span>';
                                  }}
                                />
                                <span>Preview</span>
                              </div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`speaker-bio-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Bio</Label>
                            <Textarea
                              id={`speaker-bio-${index}`}
                              value={speaker.bio}
                              onChange={(e) => updateSpeaker(index, "bio", e.target.value)}
                              placeholder="Brief description of the speaker..."
                              rows={3}
                              className="bg-white border-border focus:border-primary resize-none text-[#00629B] placeholder:text-gray-500 text-sm sm:text-base"
                            />
                          </div>
                        </div>
                        <Button
                          onClick={() => removeSpeaker(index)}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 self-end"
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
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Event Sponsors
              </h3>
              <Button onClick={addSponsor} variant="outline" size="sm" className="w-full sm:w-auto">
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
                      <div className="flex flex-col gap-4">
                        <div className="flex-1 space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor={`sponsor-name-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Sponsor Name</Label>
                            <Input
                              id={`sponsor-name-${index}`}
                              value={sponsor.name}
                              onChange={(e) => updateSponsor(index, "name", e.target.value)}
                              placeholder="Company Name"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-10 sm:h-11"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`sponsor-tier-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Tier</Label>
                            <Select
                              value={sponsor.tier}
                              onValueChange={(value) => updateSponsor(index, "tier", value)}
                            >
                              <SelectTrigger className="bg-white border-border text-[#00629B] h-10 sm:h-11">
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
                            <Label htmlFor={`sponsor-logo-${index}`} className="text-sm sm:text-base font-semibold text-gray-900">Logo URL</Label>
                            <Input
                              id={`sponsor-logo-${index}`}
                              value={sponsor.logoUrl}
                              onChange={(e) => updateSponsor(index, "logoUrl", e.target.value)}
                              placeholder="https://logo.com/logo.png"
                              className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-10 sm:h-11"
                            />
                            {sponsor.logoUrl && (
                              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                <img
                                  src={sponsor.logoUrl}
                                  alt="Preview"
                                  className="w-12 h-12 object-contain rounded border border-border bg-white p-1"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const parent = e.currentTarget.parentElement;
                                    if (parent) parent.innerHTML = '<span class="text-red-500">Invalid image URL</span>';
                                  }}
                                />
                                <span>Preview</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <Button
                          onClick={() => removeSponsor(index)}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 self-end"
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
          <div className="space-y-3 sm:space-y-6">
            <div className="flex items-center gap-1 sm:gap-2 mb-3 sm:mb-4">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
              <h3 className="text-base sm:text-lg font-semibold">Pricing & Details</h3>
            </div>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-sm sm:text-base">Event Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isFree"
                    checked={formData.isFree}
                    onCheckedChange={(checked) => updateFormData("isFree", checked)}
                  />
                  <Label htmlFor="isFree" className="text-xs sm:text-base font-semibold text-gray-900">This is a free event</Label>
                </div>

                {!formData.isFree && (
                  <div className="space-y-3 sm:space-y-4">
                    <div className="space-y-1 sm:space-y-2">
                      <Label htmlFor="priceAmount" className="text-xs sm:text-base font-semibold text-gray-900">Price Amount</Label>
                      <Input
                        id="priceAmount"
                        type="number"
                        value={formData.priceAmount}
                        onChange={(e) => updateFormData("priceAmount", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
                      />
                    </div>
                    <div className="space-y-1 sm:space-y-2">
                      <Label htmlFor="priceCurrency" className="text-xs sm:text-base font-semibold text-gray-900">Currency</Label>
                      <Input
                        id="priceCurrency"
                        value={formData.priceCurrency}
                        onChange={(e) => updateFormData("priceCurrency", e.target.value)}
                        placeholder="Dt"
                        className="bg-white border-border focus:border-primary text-[#00629B] placeholder:text-gray-500 h-8 sm:h-11 text-sm sm:text-base"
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
      <DialogContent className="w-screen sm:w-full max-w-none sm:max-w-4xl h-[95vh] overflow-hidden border-2 border-gray-200 left-0 sm:left-[50%] translate-x-0 sm:translate-x-[-50%] bg-white">
        <DialogHeader className="pb-2 sm:pb-4 border-b-2 border-gray-200 px-2 sm:px-6 bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-900 rounded-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <DialogTitle className="text-base sm:text-xl font-bold text-blue-900">
              {isEditing ? 'Edit Event' : 'Create New Event'}
            </DialogTitle>
          </div>
          <div className="mt-2 sm:mt-4">
            <Stepper steps={steps} currentStep={currentStep} />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-2 sm:px-6 scroll-smooth" data-dialog-content style={{ maxHeight: 'calc(100vh - 180px)' }}>
          <div className="py-2 sm:py-6 pb-8 sm:pb-12">
            {renderStepContent()}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pt-2 sm:pt-4 border-t-2 border-gray-200 gap-2 sm:gap-0 px-2 sm:px-6 bg-gray-50">
          <Button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            variant="outline"
            className="bg-white hover:bg-gray-100 text-gray-700 border-2 border-gray-300 hover:border-gray-400 h-8 sm:h-11 text-xs sm:text-base font-semibold"
          >
            Previous
          </Button>

          <div className="flex gap-1 sm:gap-3">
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
                {isEditing ? 'Update Event' : 'Create Event'}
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