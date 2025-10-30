import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Save, X, Edit, Plus, BookOpen, Calendar, MapPin, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { congressWorkshopsApi } from '@/services/congressApi';

interface WorkshopFormData {
  title: string;
  description: string;
  tags: string[];
  date: string;
  startTime: string;
  endTime: string;
  timezone: string;
  capacity: number;
  enableWaitlist: boolean;
  speakers: string[];
  facilitators: string[];
  location: string;
}

interface WorkshopFormProps {
  eventId: number | string;
  workshopId?: string;
  onSaved?: () => void;
}

export const WorkshopForm: React.FC<WorkshopFormProps> = ({ eventId, workshopId, onSaved }) => {
  const navigate = useNavigate();
  const isEditing = !!workshopId;
  const [formData, setFormData] = useState<WorkshopFormData>({
    title: '',
    description: '',
    tags: [],
    date: '',
    startTime: '',
    endTime: '',
    timezone: 'America/New_York',
    capacity: 20,
    enableWaitlist: false,
    speakers: [''],
    facilitators: [''],
    location: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (isEditing && workshopId) {
        const w: any = await congressWorkshopsApi.getWorkshopById(String(eventId), String(workshopId));
        const startDate = new Date(w.startAt || new Date().toISOString());
        const endDate = new Date(w.endAt || new Date().toISOString());
        setFormData({
          title: w.title || '',
          description: w.description || '',
          tags: w.tags || [],
          date: startDate.toISOString().split('T')[0],
          startTime: startDate.toTimeString().slice(0, 5),
          endTime: endDate.toTimeString().slice(0, 5),
          timezone: 'America/New_York',
          capacity: w.capacity || 0,
          enableWaitlist: false,
          speakers: (w.speakers && w.speakers.length > 0) ? w.speakers : [''],
          facilitators: (w.facilitators && w.facilitators.length > 0) ? w.facilitators : [''],
          location: w.location || ''
        });
      }
    };
    load();
  }, [isEditing, workshopId, eventId]);

  const handleSubmit = async (e: React.FormEvent, _action: 'draft' | 'publish') => {
    e.preventDefault();
    setLoading(true);
    try {
      const startAt = new Date(`${formData.date}T${formData.startTime || '00:00'}:00`).toISOString();
      const endAt = new Date(`${formData.date}T${formData.endTime || '00:00'}:00`).toISOString();
      const payload: any = {
        title: formData.title,
        description: formData.description,
        capacity: formData.capacity,
        location: formData.location,
        startAt,
        endAt,
        tags: formData.tags,
        speakers: formData.speakers,
        facilitators: formData.facilitators,
      };
      if (isEditing && workshopId) {
        await congressWorkshopsApi.updateWorkshop(String(eventId), String(workshopId), payload);
      } else {
        await congressWorkshopsApi.createWorkshop(String(eventId), payload);
      }
      onSaved?.();
      navigate(`/event/${eventId}/eventdetails?tab=workshops`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/event/${eventId}/eventdetails?tab=workshops`);
  };

  const updateField = (field: keyof WorkshopFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSpeaker = () => {
    setFormData(prev => ({ ...prev, speakers: [...prev.speakers, ''] }));
  };

  const updateSpeaker = (index: number, value: string) => {
    const newSpeakers = [...formData.speakers];
    newSpeakers[index] = value;
    setFormData(prev => ({ ...prev, speakers: newSpeakers }));
  };

  const addFacilitator = () => {
    setFormData(prev => ({ ...prev, facilitators: [...prev.facilitators, ''] }));
  };

  const updateFacilitator = (index: number, value: string) => {
    const newFacilitators = [...formData.facilitators];
    newFacilitators[index] = value;
    setFormData(prev => ({ ...prev, facilitators: newFacilitators }));
  };

  const removeSpeaker = (index: number) => {
    setFormData(prev => ({ 
      ...prev, 
      speakers: prev.speakers.filter((_, i) => i !== index) 
    }));
  };

  const removeFacilitator = (index: number) => {
    setFormData(prev => ({ 
      ...prev, 
      facilitators: prev.facilitators.filter((_, i) => i !== index) 
    }));
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6">
      {/* Elegant Header Design */}
      <div className="mb-8">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                {isEditing ? <Edit className="w-6 h-6 text-gray-700" /> : <Plus className="w-6 h-6 text-gray-700" />}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                  {isEditing ? 'Edit Workshop' : 'Create Workshop'}
                </h1>
                <p className="text-gray-600 text-sm sm:text-base">
                  {isEditing ? 'Update workshop details and settings' : 'Configure workshop information and schedule'}
                </p>
              </div>
            </div>

            {/* Simple Progress Indicator */}
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
              <span>Basic Information</span>
              <div className="w-8 h-px bg-gray-200"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <span>Schedule & Details</span>
              <div className="w-8 h-px bg-gray-200"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <span>Publish</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <form onSubmit={(e) => handleSubmit(e, 'publish')} className="space-y-8">
        {/* Basic Information Card */}
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                <BookOpen className="w-5 h-5 text-gray-700" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Basic Information</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4 lg:col-span-2">
                <div className="group">
                  <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                    Workshop Title <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      value={formData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      placeholder="Enter an engaging workshop title..."
                      className="pl-4 pr-4 py-3 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                      required
                    />
                    <div className="absolute right-3 top-3 text-gray-400 opacity-0 group-focus-within:opacity-100 transition-opacity">
                      ✨
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="group mb-4">
                  <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                    Description <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <textarea
                      value={formData.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      placeholder="Describe what participants will learn, what skills they'll gain, and why they should attend..."
                      className="w-full pl-4 pr-4 py-3 bg-white text-black border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 resize-none"
                      rows={4}
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                      {formData.description.length}/500
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="group">
                  <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                    Tags & Topics
                  </Label>
                  <Input
                    value={formData.tags.join(', ')}
                    onChange={(e) => updateField('tags', e.target.value.split(',').map(tag => tag.trim()))}
                    placeholder="AI, Machine Learning, Deep Learning, Neural Networks"
                    className="border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                  />
                  <p className="text-xs text-gray-500 mt-1">Separate multiple tags with commas</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Card */}
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                <Calendar className="w-5 h-5 text-gray-700" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Schedule & Timing</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                  📆 Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                  Start Time <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => updateField('startTime', e.target.value)}
                  className="border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                  End Time <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => updateField('endTime', e.target.value)}
                  className="border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div className="mt-6">
              <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                Location <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="Conference Room A101, Main Auditorium, Virtual Meeting, etc."
                  className="border-2 border-gray-200 rounded-xl pl-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                  required
                />
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Capacity & Team Card */}
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                <Users className="w-5 h-5 text-gray-700" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Capacity & Team</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div>
                <Label className="text-sm font-semibold text-gray-800 mb-2 block">
                  Maximum Capacity <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    type="number"
                    value={formData.capacity.toString()}
                    onChange={(e) => updateField('capacity', parseInt(e.target.value) || 0)}
                    placeholder="25"
                    className="border-2 border-gray-200 rounded-xl pl-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                    required
                  />
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Maximum number of participants</p>
              </div>

              <div className="flex items-center justify-start space-x-3 pt-8">
                <input
                  type="checkbox"
                  id="waitlist"
                  checked={formData.enableWaitlist}
                  onChange={(e) => updateField('enableWaitlist', e.target.checked)}
                  className="w-5 h-5 border-2 border-gray-300 rounded-lg text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div>
                  <label htmlFor="waitlist" className="text-sm font-semibold text-gray-800 cursor-pointer">
                    Enable Waitlist
                  </label>
                  <p className="text-xs text-gray-500">Allow oversubscription</p>
                </div>
              </div>
            </div>

            {/* Speakers Section */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                  <Users className="w-4 h-4 text-gray-700" />
                </div>
                <Label className="text-lg font-semibold text-gray-800">Speakers</Label>
              </div>
              <div className="space-y-3">
                {formData.speakers.map((speaker, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                    <div className="w-8 h-8 bg-white rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 font-semibold">
                      {index + 1}
                    </div>
                    <Input
                      value={speaker}
                      onChange={(e) => updateSpeaker(index, e.target.value)}
                      placeholder="Speaker name and credentials..."
                      className="flex-1 border-0 focus:ring-0 p-0"
                    />
                    {formData.speakers.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSpeaker(index)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addSpeaker}
                  className="border-2 border-dashed border-gray-300 hover:border-gray-400 text-gray-600 hover:text-gray-800 rounded-xl"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Speaker
                </Button>
              </div>
            </div>

            {/* Facilitators Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                  <Users className="w-4 h-4 text-gray-700" />
                </div>
                <Label className="text-lg font-semibold text-gray-800">Facilitators</Label>
              </div>
              <div className="space-y-3">
                {formData.facilitators.map((facilitator, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                    <div className="w-8 h-8 bg-white rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 font-semibold">
                      {index + 1}
                    </div>
                    <Input
                      value={facilitator}
                      onChange={(e) => updateFacilitator(index, e.target.value)}
                      placeholder="Facilitator name and role..."
                      className="flex-1 border-0 focus:ring-0 p-0"
                    />
                    {formData.facilitators.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFacilitator(index)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addFacilitator}
                  className="border-2 border-dashed border-gray-300 hover:border-gray-400 text-gray-600 hover:text-gray-800 rounded-xl"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Facilitator
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Clean Sticky Footer */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 sm:px-6 py-4 mt-8 -mx-4 sm:-mx-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>All fields completed. Ready to publish.</span>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="flex-1 sm:flex-none px-6 py-2 border border-gray-300 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={(e) => handleSubmit(e as any, 'draft')}
              disabled={loading}
              className="flex-1 sm:flex-none px-6 py-2 border border-gray-300 rounded-lg"
            >
              <Save className="mr-2 h-4 w-4" />
              {loading ? 'Saving...' : 'Save Draft'}
            </Button>
            <Button
              onClick={(e) => handleSubmit(e as any, 'publish')}
              disabled={loading}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-lg"
            >
              {isEditing ? 'Update Workshop' : 'Publish Workshop'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
