import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { LoginPrompt } from '@/components/auth/LoginPrompt';
import { 
  User, 
  Mail, 
  Phone, 
  Building, 
  GraduationCap, 
  MapPin, 
  Calendar,
  CheckCircle,
  Loader2,
  CreditCard,
  Shield,
  Star,
  Heart,
  Award,
  BookOpen,
  Briefcase,
  Home,
  Settings,
  Info,
  AlertCircle
} from 'lucide-react';
import { publicApi, PublicEvent } from '@/services/publicApi';
import { registrationApi } from '@/services/registrationApi';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  organization: string;
  position: string;
  country: string;
  registrationType: string;
  accommodationNeeded: boolean;
  specialRequirements: string;
  agreedToTerms: boolean;
  [key: string]: string | boolean; // Allow dynamic fields
}

const RegistrationPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading, user } = useAuthStatus();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [eventData, setEventData] = useState<PublicEvent | null>(null);
  const [enrollmentForm, setEnrollmentForm] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organization: '',
    position: '',
    country: '',
    registrationType: '',
    accommodationNeeded: false,
    specialRequirements: '',
    agreedToTerms: false,
  });

  // Fetch event data and enrollment form
  useEffect(() => {
    const fetchEventData = async (retryCount = 0) => {
      if (!eventId) return;
      
      try {
        setLoading(true);
        console.log(`Fetching event data for ${eventId} (attempt ${retryCount + 1})`);
        
        // Fetch event data using the route param directly (slug, ObjectId or numeric)
        const event = await publicApi.getEventById(eventId);
        setEventData(event);
        
        // Always fetch enrollment form from public endpoint (populated fields/payment methods)
        try {
          const form = await publicApi.getEnrollmentForm(eventId);
          setEnrollmentForm(form);
        } catch (e) {
          console.warn('Enrollment form not found or error fetching:', e);
          setEnrollmentForm(null);
        }
        
      } catch (error: any) {
        console.error('Error fetching event data:', error);
        
        // Retry logic for timeout errors
        if (error.message?.includes('timeout') && retryCount < 2) {
          console.log(`Retrying in 2 seconds... (attempt ${retryCount + 1})`);
          setTimeout(() => fetchEventData(retryCount + 1), 2000);
          return;
        }
        
        toast({
          title: "Error",
          description: error.message?.includes('timeout') 
            ? "The server is taking too long to respond. Please check your connection and try again."
            : "Failed to load event information. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, [eventId, toast]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Helpers for dynamic select options
  const parseOptions = (opts: any): string[] => {
    if (!opts) return [];
    if (Array.isArray(opts)) return opts.map(String);
    if (typeof opts === 'string') {
      try {
        const arr = JSON.parse(opts);
        return Array.isArray(arr) ? arr.map(String) : String(opts).split(/\r?\n|;|\||,/).map(s => s.trim()).filter(Boolean);
      } catch {
        return String(opts).split(/\r?\n|;|\||,/).map(s => s.trim()).filter(Boolean);
      }
    }
    return [];
  };

  const isBranchField = (field: any) => /branch/i.test(`${field?.name || ''} ${field?.label || ''}`);
  const getBranchOptions = () => [
    "-- Select your branch --",
    "IEEE ENET'Com Student Branch",
    "IEEE ENIG Student Branch",
    "IEEE ENISo Student Branch",
    "IEEE ENIT Student Branch",
    "IEEE ESPRIT Student Branch",
    'Other',
  ];
  const isGenderField = (field: any) => /gender/i.test(`${field?.name || ''} ${field?.label || ''}`);
  const getGenderOptions = () => ['Male','Female','Other','Prefer not to say'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.agreedToTerms) {
      toast({
        title: "Terms Required",
        description: "Please agree to the terms and conditions to proceed.",
        variant: "destructive"
      });
      return;
    }

    if (!eventId) {
      toast({
        title: "Error",
        description: "Event ID is missing. Please try again.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const payload: any = enrollmentForm?._id ? { formId: enrollmentForm._id, answers: formData } : formData;
      await registrationApi.submitRegistration(eventId, payload);
      toast({
        title: "Registration Successful!",
        description: `Welcome to ${eventData?.title || 'the event'}. Check your email for confirmation.`,
      });
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Registration Failed",
        description: "There was an error submitting your registration. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state
  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading registration form...</p>
        </div>
      </div>
    );
  }

  // Show authentication prompt if not logged in
  if (!isAuthenticated) {
    return (
      <LoginPrompt 
        title="Login Required for Registration"
        description="Please log in to your account to register for this event."
      />
    );
  }

  // Show error state if no event data
  if (!eventData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Event not found or not available for registration.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="registration-page min-h-screen bg-background relative flex items-center justify-center p-4">
      {/* Professional Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url('/background_registration.jpg')`
        }}
      />

      {/* Registration Form */}
      <div className="relative z-10 w-full max-w-2xl mt-48">
        <Card className="bg-card border-border shadow-lg">
          <CardHeader className="text-center pb-8">
            {/* Event Banner Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative group w-full max-w-2xl">
                <img 
                  src={eventData.bannerUrl || eventData.logoUrl || 'https://i.ibb.co/CqB9jWR/ieee-1920x1080-1.jpg'} 
                  alt={`${eventData.title} Banner`}
                  className="h-40 w-full max-w-full object-cover rounded-xl shadow-xl border-2 border-border/20 group-hover:shadow-2xl transition-all duration-300"
                />
                {/* Subtle overlay for better visual appeal */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent rounded-xl"></div>
                {/* Optional border glow effect */}
                <div className="absolute inset-0 rounded-xl ring-1 ring-primary/20"></div>
              </div>
            </div>
            
            {/* Event Logo (smaller, if different from banner) */}
            {eventData.logoUrl && eventData.bannerUrl && (eventData.logoUrl !== eventData.bannerUrl) && (
              <div className="flex justify-center mb-6">
                <img 
                  src={eventData.logoUrl} 
                  alt={`${eventData.title} Logo`}
                  className="h-12 w-auto object-contain"
                />
              </div>
            )}
            
            <div className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-md mb-6">
              <Calendar className="w-4 h-4" />
              <span className="font-medium text-sm">{eventData.title}</span>
            </div>
            
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Event Registration
            </h1>
            
            <div className="flex items-center justify-center gap-6 text-muted-foreground text-sm mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{new Date(eventData.date).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{eventData.location}</span>
              </div>
            </div>
            
            <p className="text-muted-foreground">
              Please fill out the form below to register for {eventData.title}
            </p>
          </CardHeader>
          
          <CardContent className="px-8 pb-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Dynamic Form Fields from Enrollment Form */}
              {enrollmentForm?.fields?.length > 0 ? (
                <div className="space-y-4">
                  {enrollmentForm.fields.map((field: any, index: number) => (
                    <div key={index} className="space-y-2">
                      {field.type === 'header' ? (
                        <div className="flex items-center gap-3 pb-2 border-b border-border">
                          <h3 className="text-lg font-semibold text-foreground">{field.label}</h3>
                        </div>
                      ) : (
                        <>
                          <Label htmlFor={field.label} className="text-foreground font-medium">
                            {field.label} {field.required && '*'}
                          </Label>
                          {field.type === 'select' || isGenderField(field) || (isBranchField(field) && (!field.options || parseOptions(field.options).length === 0)) ? (
                            <Select 
                              value={formData[field.label] as string || ''}
                              onValueChange={(value) => handleInputChange(field.label, value)}
                            >
                              <SelectTrigger className="bg-input border-border focus:border-primary focus:ring-primary/20 h-11">
                                <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                              </SelectTrigger>
                              <SelectContent className="bg-popover border-border z-50">
                                {(isBranchField(field) && (!field.options || parseOptions(field.options).length === 0)
                                  ? getBranchOptions()
                                  : isGenderField(field) && (!field.options || parseOptions(field.options).length === 0)
                                  ? getGenderOptions()
                                  : parseOptions(field.options)
                                ).map((option: string, optIndex: number) => (
                                  <SelectItem key={optIndex} value={option}>{option}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : ['multiselect','multi_select','multi select'].includes(String(field.type).toLowerCase()) ? (
                            <div className="space-y-2">
                              <select
                                id={field.label}
                                multiple
                                className="w-full bg-input border-border focus:border-primary focus:ring-primary/20 h-auto rounded-md p-2"
                                value={Array.isArray(formData[field.label]) ? (formData[field.label] as unknown as string[]) : []}
                                onChange={(e) => {
                                  const selected = Array.from(e.currentTarget.selectedOptions).map(o => o.value);
                                  handleInputChange(field.label, selected);
                                }}
                              >
                                {parseOptions(field.options).map((option: string, optIndex: number) => (
                                  <option key={optIndex} value={option}>{option}</option>
                                ))}
                              </select>
                            </div>
                          ) : ['radio','radio_buttons','radio buttons'].includes(String(field.type).toLowerCase()) ? (
                            <div className="space-y-2">
                              <RadioGroup value={(formData[field.label] as string) || ''} onValueChange={(value) => handleInputChange(field.label, value)}>
                                {parseOptions(field.options).map((option: string, optIndex: number) => (
                                  <div key={optIndex} className="flex items-center space-x-2">
                                    <RadioGroupItem id={`${field.label}-${optIndex}`} value={option} />
                                    <Label htmlFor={`${field.label}-${optIndex}`}>{option}</Label>
                                  </div>
                                ))}
                              </RadioGroup>
                            </div>
                          ) : ['checkboxes','checkbox_group','checkbox group'].includes(String(field.type).toLowerCase()) ? (
                            <div className="space-y-2">
                              {parseOptions(field.options).map((option: string, optIndex: number) => {
                                const current: string[] = Array.isArray(formData[field.label]) ? (formData[field.label] as unknown as string[]) : [];
                                const checked = current.includes(option);
                                return (
                                  <div key={optIndex} className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`${field.label}-${optIndex}`}
                                      checked={checked}
                                      onCheckedChange={(c) => {
                                        const next = new Set(current);
                                        if (c) next.add(option); else next.delete(option);
                                        handleInputChange(field.label, Array.from(next));
                                      }}
                                    />
                                    <Label htmlFor={`${field.label}-${optIndex}`}>{option}</Label>
                                  </div>
                                );
                              })}
                            </div>
                          ) : ['file','file_upload','file upload','fileupload'].includes(String(field.type).toLowerCase()) ? (
                            <Input
                              id={field.label}
                              type="file"
                              onChange={(e) => handleInputChange(field.label, e.currentTarget.files?.[0] || null)}
                              className="bg-input border-border focus:border-primary focus:ring-primary/20 h-11"
                              required={field.required}
                            />
                          ) : ['header','section','section_header','section header'].includes(String(field.type).toLowerCase()) ? (
                            <div className="pb-2 pt-4 border-b border-border">
                              <h3 className="text-lg font-semibold">{field.label}</h3>
                              {field.helpText && <p className="text-sm text-muted-foreground">{String(field.helpText)}</p>}
                            </div>
                          ) : ['consent','consent_checkbox','consent checkbox'].includes(String(field.type).toLowerCase()) ? (
                            <div className="flex items-start space-x-3 p-4 bg-secondary/10 rounded-md border border-border">
                              <Checkbox
                                id={field.label}
                                checked={Boolean(formData[field.label])}
                                onCheckedChange={(checked) => handleInputChange(field.label, checked as boolean)}
                                className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground mt-0.5"
                                required={field.required}
                              />
                              <Label htmlFor={field.label} className="text-sm text-foreground leading-relaxed cursor-pointer">
                                {field.label}
                              </Label>
                            </div>
                          ) : ['hidden'].includes(String(field.type).toLowerCase()) ? (
                            <input type="hidden" name={field.label} value={String(formData[field.label] || '')} />
                          ) : field.type === 'checkbox' ? (
                            <div className="flex items-center space-x-3 p-4 bg-secondary/20 rounded-md border border-border">
                              <Checkbox
                                id={field.label}
                                checked={formData[field.label] as boolean || false}
                                onCheckedChange={(checked) => handleInputChange(field.label, checked as boolean)}
                                className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                              />
                              <Label htmlFor={field.label} className="text-foreground font-medium cursor-pointer">
                                {field.label}
                              </Label>
                            </div>
                          ) : (
                            <Input
                              id={field.label}
                              type={field.type === 'email' ? 'email' : field.type === 'tel' ? 'tel' : 'text'}
                              value={formData[field.label] as string || ''}
                              onChange={(e) => handleInputChange(field.label, e.target.value)}
                              className="bg-input border-border focus:border-primary focus:ring-primary/20 h-11"
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                              required={field.required}
                            />
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-md border border-border bg-secondary/10 text-sm text-muted-foreground">
                  Registration form isn’t configured yet. Please check back later.
                </div>
              )}

              {/* Terms and Submit */}
              <div className="space-y-6">
                <div className="flex items-start space-x-3 p-4 bg-secondary/10 rounded-md border border-border">
                  <Checkbox
                    id="terms"
                    checked={formData.agreedToTerms}
                    onCheckedChange={(checked) => handleInputChange('agreedToTerms', checked as boolean)}
                    className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground mt-0.5"
                    required
                  />
                  <Label htmlFor="terms" className="text-sm text-foreground leading-relaxed cursor-pointer">
                    I agree to the{' '}
                    <span className="text-primary hover:underline cursor-pointer">
                      Terms & Conditions
                    </span>
                    {' '}and{' '}
                    <span className="text-primary hover:underline cursor-pointer">
                      Privacy Policy
                    </span>
                    . I understand that my information will be used for event registration and communication purposes only.
                  </Label>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 h-12 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing Registration...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Complete Registration
                    </div>
                  )}
                </Button>

                <div className="text-center space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Your information is secure and encrypted
                  </p>
                  <p className="text-xs text-muted-foreground">
                    You'll receive a confirmation email with payment instructions
                  </p>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegistrationPage;