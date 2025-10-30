import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import customRegApi from '@/services/customRegApi';
import type { OrganizerRegistrationDto } from '@/services/customRegApi';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ImageUpload } from '@/components/shared/ImageUpload';
import { Image as ImageIcon } from 'lucide-react';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  title: z.string().min(1, 'Title is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  location: z.string().min(1, 'Location is required'),
  mobilePhone: z.string().min(10, 'Mobile phone is required'),
  bio: z.string().optional(),
  logoUrl: z.string().optional(),
  bannerUrl: z.string().optional(),
  achievements: z.array(z.string()).optional(),
  facebookLink: z.string().optional().or(z.literal('')),
  instagramLink: z.string().optional().or(z.literal('')),
  websiteLink: z.string().optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema> & OrganizerRegistrationDto; // Align with API DTO

export function OrganizerRegistrationForm() {
  const [loading, setLoading] = useState(false);
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      achievements: [],
      logoUrl: '',
      bannerUrl: '',
      bio: '',
      facebookLink: '',
      instagramLink: '',
      websiteLink: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await customRegApi.registerOrganizer(data);
      toast.success('Organizer registration submitted successfully! It will be reviewed.');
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
        <h3 className="text-xl font-bold text-gray-900 mb-1">Organization Details</h3>
        <p className="text-sm text-gray-600">Please provide your organization information</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name" className="text-sm font-semibold text-gray-900">Name *</Label>
          <Input id="name" {...form.register('name')} />
          {form.formState.errors.name && <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>}
        </div>
        <div>
          <Label htmlFor="title" className="text-sm font-semibold text-gray-900">Title *</Label>
          <Input id="title" {...form.register('title')} />
          {form.formState.errors.title && <p className="text-red-500 text-sm mt-1">{form.formState.errors.title.message}</p>}
        </div>
        <div>
          <Label htmlFor="email" className="text-sm font-semibold text-gray-900">Email *</Label>
          <Input id="email" type="email" {...form.register('email')} />
          {form.formState.errors.email && <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>}
        </div>
        <div>
          <Label htmlFor="password" className="text-sm font-semibold text-gray-900">Password *</Label>
          <Input id="password" type="password" {...form.register('password')} />
          {form.formState.errors.password && <p className="text-red-500 text-sm mt-1">{form.formState.errors.password.message}</p>}
        </div>
        <div>
          <Label htmlFor="location" className="text-sm font-semibold text-gray-900">Location *</Label>
          <Input id="location" {...form.register('location')} />
          {form.formState.errors.location && <p className="text-red-500 text-sm mt-1">{form.formState.errors.location.message}</p>}
        </div>
        <div>
          <Label htmlFor="mobilePhone" className="text-sm font-semibold text-gray-900">Mobile Phone *</Label>
          <Input id="mobilePhone" {...form.register('mobilePhone')} />
          {form.formState.errors.mobilePhone && <p className="text-red-500 text-sm mt-1">{form.formState.errors.mobilePhone.message}</p>}
        </div>
      </div>
      <div>
        <Label htmlFor="bio" className="text-sm font-semibold text-gray-900">Bio (Optional)</Label>
        <Textarea id="bio" {...form.register('bio')} placeholder="Tell us about your organization and experience..." rows={4} />
      </div>
      
      {/* Images Section */}
      <Card className="border-2 border-blue-200 shadow-sm">
        <CardHeader className="bg-blue-50 border-b border-blue-200">
          <CardTitle className="text-lg font-bold text-blue-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            Profile Images (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Organization Logo</h3>
            <div className="max-w-xs">
              <ImageUpload
                currentImage={form.watch('logoUrl') || ''}
                onImageChange={(url) => form.setValue('logoUrl', url)}
                uploadType="organizer-logo"
                label=""
                aspectRatio="1/1"
                height="h-48"
                maxSizeMB={5}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">Recommended: 512x512px square logo</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Profile Banner</h3>
            <ImageUpload
              currentImage={form.watch('bannerUrl') || ''}
              onImageChange={(url) => form.setValue('bannerUrl', url)}
              uploadType="organizer-banner"
              label=""
              aspectRatio="16/9"
              height="h-56"
              maxSizeMB={10}
            />
            <p className="text-xs text-gray-500 mt-2">Recommended: 1920x1080px banner</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6">
          <Label className="text-sm font-semibold text-gray-900">Achievements (Optional)</Label>
          <p className="text-sm text-gray-500 mb-2">Add up to 5 achievements</p>
          {/* Simple array input; can enhance with multi-input */}
          <Input placeholder="Enter achievements separated by commas" onChange={(e) => form.setValue('achievements', e.target.value.split(',').map(s => s.trim()))} />
          {form.formState.errors.achievements && <p className="text-red-500 text-sm mt-1">{form.formState.errors.achievements.message}</p>}
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="facebookLink" className="text-sm font-semibold text-gray-900">Facebook (Optional)</Label>
          <Input id="facebookLink" {...form.register('facebookLink')} />
          {form.formState.errors.facebookLink && <p className="text-red-500 text-sm mt-1">{form.formState.errors.facebookLink.message}</p>}
        </div>
        <div>
          <Label htmlFor="instagramLink" className="text-sm font-semibold text-gray-900">Instagram (Optional)</Label>
          <Input id="instagramLink" {...form.register('instagramLink')} />
          {form.formState.errors.instagramLink && <p className="text-red-500 text-sm mt-1">{form.formState.errors.instagramLink.message}</p>}
        </div>
        <div>
          <Label htmlFor="websiteLink" className="text-sm font-semibold text-gray-900">Website (Optional)</Label>
          <Input id="websiteLink" {...form.register('websiteLink')} />
          {form.formState.errors.websiteLink && <p className="text-red-500 text-sm mt-1">{form.formState.errors.websiteLink.message}</p>}
        </div>
      </div>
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
            'Register as Organizer'
          )}
        </Button>
      </motion.div>
    </form>
  );
}