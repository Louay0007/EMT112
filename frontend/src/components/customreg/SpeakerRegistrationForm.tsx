import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import customRegApi from '@/services/customRegApi';
import type { SpeakerRegistrationDto } from '@/services/customRegApi';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ImageUpload } from '@/components/shared/ImageUpload';
import { Camera } from 'lucide-react';

const schema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  title: z.string().min(1, 'Title is required'),
  organization: z.string().min(1, 'Organization is required'),
  location: z.string().optional(),
  website: z.string().optional().or(z.literal('')),
  photo: z.string().optional(),
  bio: z.string().min(1, 'Bio is required'),
  expertise: z.array(z.string()).min(1, 'At least one expertise area is required'),
  topics: z.array(z.string()).optional(),
  achievements: z.array(z.string()).optional(),
  awards: z.array(z.string()).optional(),
  profession: z.string().optional(),
  trainingCertificationsLink: z.string().optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema> & SpeakerRegistrationDto; // Align with API DTO

export function SpeakerRegistrationForm() {
  const [loading, setLoading] = useState(false);
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      expertise: [],
      topics: [],
      achievements: [],
      awards: [],
      photo: '',
      bio: '',
      location: '',
      website: '',
      trainingCertificationsLink: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await customRegApi.registerSpeaker(data);
      toast.success('Speaker registration submitted successfully! It will be reviewed.');
      form.reset();
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-1">Speaker Profile</h3>
        <p className="text-sm text-gray-600">Share your expertise and professional background</p>
      </div>
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fullName" className="text-sm font-semibold text-gray-900">Full Name *</Label>
          <Input id="fullName" {...form.register('fullName')} placeholder="John Doe" />
          {form.formState.errors.fullName && <p className="text-red-500 text-sm mt-1">{form.formState.errors.fullName.message}</p>}
        </div>
        <div>
          <Label htmlFor="title" className="text-sm font-semibold text-gray-900">Professional Title *</Label>
          <Input id="title" {...form.register('title')} placeholder="e.g., Senior Software Engineer" />
          {form.formState.errors.title && <p className="text-red-500 text-sm mt-1">{form.formState.errors.title.message}</p>}
        </div>
        <div>
          <Label htmlFor="organization" className="text-sm font-semibold text-gray-900">Organization *</Label>
          <Input id="organization" {...form.register('organization')} placeholder="Company/University Name" />
          {form.formState.errors.organization && <p className="text-red-500 text-sm mt-1">{form.formState.errors.organization.message}</p>}
        </div>
        <div>
          <Label htmlFor="location" className="text-sm font-semibold text-gray-900">Location (Optional)</Label>
          <Input id="location" {...form.register('location')} placeholder="City, Country" />
        </div>
        <div>
          <Label htmlFor="email" className="text-sm font-semibold text-gray-900">Email *</Label>
          <Input id="email" type="email" {...form.register('email')} placeholder="john@example.com" />
          {form.formState.errors.email && <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>}
        </div>
        <div>
          <Label htmlFor="password" className="text-sm font-semibold text-gray-900">Password *</Label>
          <Input id="password" type="password" {...form.register('password')} placeholder="Min. 6 characters" />
          {form.formState.errors.password && <p className="text-red-500 text-sm mt-1">{form.formState.errors.password.message}</p>}
        </div>
        <div>
          <Label htmlFor="website" className="text-sm font-semibold text-gray-900">Website (Optional)</Label>
          <Input id="website" {...form.register('website')} placeholder="https://yourwebsite.com" />
        </div>
      </div>

      {/* Bio */}
      <div>
        <Label htmlFor="bio" className="text-sm font-semibold text-gray-900">Professional Bio *</Label>
        <Textarea 
          id="bio" 
          {...form.register('bio')} 
          placeholder="Tell us about your professional experience and expertise..."
          rows={4}
        />
        {form.formState.errors.bio && <p className="text-red-500 text-sm mt-1">{form.formState.errors.bio.message}</p>}
      </div>

      {/* Profile Photo */}
      <Card className="border-2 border-blue-200 shadow-sm">
        <CardHeader className="bg-blue-50 border-b border-blue-200">
          <CardTitle className="text-lg font-bold text-blue-900 flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Profile Photo (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="max-w-xs mx-auto">
            <ImageUpload
              currentImage={form.watch('photo') || ''}
              onImageChange={(url) => form.setValue('photo', url)}
              uploadType="speaker-photo"
              label=""
              aspectRatio="1/1"
              height="h-48"
              maxSizeMB={5}
            />
            <p className="text-xs text-gray-500 mt-2 text-center">Recommended: 512x512px square photo</p>
          </div>
        </CardContent>
      </Card>

      {/* Professional Information */}
      <Card className="border-2 border-blue-200 shadow-sm">
        <CardHeader className="bg-blue-50 border-b border-blue-200">
          <CardTitle className="text-lg font-bold text-blue-900">Professional Information</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="expertise" className="text-sm font-semibold text-gray-900">Areas of Expertise * (comma-separated)</Label>
            <Input 
              id="expertise" 
              placeholder="e.g., Machine Learning, Cloud Computing, Cybersecurity"
              onChange={(e) => form.setValue('expertise', e.target.value.split(',').map(s => s.trim()).filter(s => s))}
            />
            <p className="text-xs text-gray-500 mt-1">Enter your expertise areas separated by commas</p>
            {form.formState.errors.expertise && <p className="text-red-500 text-sm mt-1">{form.formState.errors.expertise.message}</p>}
          </div>

          <div>
            <Label htmlFor="topics" className="text-sm font-semibold text-gray-900">Speaking Topics (Optional, comma-separated)</Label>
            <Input 
              id="topics" 
              placeholder="e.g., AI Ethics, Blockchain Applications"
              onChange={(e) => form.setValue('topics', e.target.value.split(',').map(s => s.trim()).filter(s => s))}
            />
          </div>

          <div>
            <Label htmlFor="achievements" className="text-sm font-semibold text-gray-900">Achievements (Optional, comma-separated)</Label>
            <Input 
              id="achievements" 
              placeholder="e.g., Published 10+ research papers, Led 50+ workshops"
              onChange={(e) => form.setValue('achievements', e.target.value.split(',').map(s => s.trim()).filter(s => s))}
            />
          </div>

          <div>
            <Label htmlFor="awards" className="text-sm font-semibold text-gray-900">Awards & Recognition (Optional, comma-separated)</Label>
            <Input 
              id="awards" 
              placeholder="e.g., Best Speaker Award 2023, IEEE Outstanding Contribution"
              onChange={(e) => form.setValue('awards', e.target.value.split(',').map(s => s.trim()).filter(s => s))}
            />
          </div>
        </CardContent>
      </Card>

      <motion.div
        whileHover={{ scale: 1.02 }}
        className="flex justify-center pt-4"
      >
        <Button 
          type="submit" 
          disabled={loading} 
          className="bg-[#00629B] hover:bg-[#004c7a] text-white w-full max-w-sm h-12 text-base font-semibold shadow-lg transition-all"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Submitting...
            </span>
          ) : (
            'Register as Speaker'
          )}
        </Button>
      </motion.div>
    </form>
  );
}