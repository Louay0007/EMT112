import React, { useState, useEffect, ChangeEvent } from 'react';
import { X, Globe, Facebook, Link, Calendar, MapPin, Users, Upload, FileText, Settings, ChevronDown, UserPlus } from 'lucide-react';
import { AdminEvent, EventCategory, EventStatus, EventType, AdminUser, adminApi } from '@/services/adminApi';
import { ImageUpload } from '@/components/shared/ImageUpload';

interface EventFormData {
  // Basic Information
  title: string;
  description: string;
  date: string;
  location: string;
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
  sponsors: { name: string; tier: string; logoUrl?: string }[];

  // Speakers
  speakers: { name: string; photo?: string; title?: string; bio?: string }[];

  // Organizers
  organizerIds: string[];

  // Other fields
  priceAmount: number;
  priceCurrency: string;
  isFree: boolean;
}

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (event: EventFormData) => void;
  event?: AdminEvent | null;
}

const EventModal: React.FC<EventModalProps> = ({ isOpen, onClose, onSubmit, event }) => {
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
    organizerIds: [],
    priceAmount: 0,
    priceCurrency: "Dt",
    isFree: true,
  };
  const [formData, setFormData] = useState<EventFormData>(initialFormData);
  const [organizers, setOrganizers] = useState<AdminUser[]>([]);
  const [loadingOrganizers, setLoadingOrganizers] = useState(false);

  // Load organizers on component mount
  useEffect(() => {
    const loadOrganizers = async () => {
      try {
        setLoadingOrganizers(true);
        const data = await adminApi.getOrganizers();
        setOrganizers(data);
      } catch (error) {
        console.error('Failed to load organizers:', error);
      } finally {
        setLoadingOrganizers(false);
      }
    };
    
    if (isOpen) {
      loadOrganizers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title || '',
        description: event.description || '',
        date: event.date || '',
        location: event.location || '',
        capacity: event.capacity || 0,
        status: event.status ?? 'DRAFT',
        category: event.category ?? 'CS',
        type: event.type ?? 'NORMAL',
        eventTag: event.eventTag || '',
        bannerUrl: event.bannerUrl || '',
        logoUrl: event.logoUrl || '',
        programImageUrl: event.programImageUrl || '',
        facebookLink: event.facebookLink || '',
        websiteLink: event.websiteLink || '',
        sponsors: event.sponsors || [],
        speakers: event.speakers || [],
        organizerIds: event.organizerIds || [],
        priceAmount: event.priceAmount || 0,
        priceCurrency: event.priceCurrency || 'Dt',
        isFree: event.isFree ?? true,
      });
    } else {
      setFormData(initialFormData);
    }
  }, [event]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, field: 'bannerFile' | 'logoFile') => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [field]: file,
        [`${field === 'bannerFile' ? 'bannerUrl' : 'logoUrl'}`]: URL.createObjectURL(file)
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Double check required fields
    // Validation for required fields
    const requiredFields = ['title', 'description', 'date', 'location', 'capacity', 'status', 'category', 'type'];
    for (const field of requiredFields) {
      if (!formData[field as keyof EventFormData] ||
          typeof formData[field as keyof EventFormData] === 'string' &&
          (formData[field as keyof EventFormData] as string).trim() === '') {
        alert(`Please fill in the required field: ${field}`);
        return;
      }
    }

    if (formData.capacity <= 0) {
      alert('Capacity must be a positive number');
      return;
    }

    // Validate organizers
    if (formData.organizerIds.length === 0) {
      alert('Please select at least one organizer for the event');
      return;
    }

    // Image validation handled by ImageUpload component

    // Ensure at least one sponsor and one speaker
    if (formData.sponsors.length === 0) {
      if (!confirm('No sponsors added. Continue?')) return;
    }
    if (formData.speakers.length === 0) {
      if (!confirm('No speakers added. Continue?')) return;
    }

    onSubmit(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-100">
        <div className="flex items-center justify-between p-8 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-900 to-blue-700 bg-clip-text text-transparent">
            {event ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button 
            onClick={onClose}
            className="p-3 hover:bg-blue-100 rounded-xl transition-all duration-300 hover:scale-110"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <h3 className="text-xl font-semibold text-blue-900 mb-4">Basic Information</h3>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Event Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Date *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Location *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Capacity *
              </label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value) || 0})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Event Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value as EventType})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              >
                <option value="NORMAL">Normal</option>
                <option value="CONGRESS">Congress</option>
                <option value="CONFERENCE">Conference</option>
                <option value="HACKATHON">Hackathon</option>
                <option value="ONLINE">Online</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value as EventCategory})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              >
                <option value="CS">CS</option>
                <option value="RAS">RAS</option>
                <option value="IAS">IAS</option>
                <option value="WIE">WIE</option>
                <option value="PES">PES</option>
                <option value="COMM">COMM</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as EventStatus})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                required
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Event Tag
              </label>
              <input
                type="text"
                value={formData.eventTag}
                onChange={(e) => setFormData({...formData, eventTag: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
              />
            </div>
          </div>

          {/* Organizers Selection */}
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="w-5 h-5 text-blue-900" />
              <h3 className="text-xl font-semibold text-blue-900">Event Organizers *</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Select one or more organizers who will manage this event. All selected organizers will have full access to manage the event and view statistics.
            </p>
            
            {loadingOrganizers ? (
              <div className="text-center py-4 text-gray-500">Loading organizers...</div>
            ) : (
              <div className="space-y-3">
                {organizers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                    No organizers available
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto border border-gray-200 rounded-xl p-4">
                    {organizers.map((organizer) => (
                      <label
                        key={organizer._id}
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.organizerIds.includes(organizer._id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.organizerIds.includes(organizer._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                organizerIds: [...formData.organizerIds, organizer._id]
                              });
                            } else {
                              setFormData({
                                ...formData,
                                organizerIds: formData.organizerIds.filter(id => id !== organizer._id)
                              });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">{organizer.name}</div>
                          <div className="text-sm text-gray-500 truncate">{organizer.email}</div>
                        </div>
                        {formData.organizerIds.includes(organizer._id) && (
                          <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full" />
                        )}
                      </label>
                    ))}
                  </div>
                )}
                {formData.organizerIds.length > 0 && (
                  <div className="text-sm text-blue-600 font-medium">
                    {formData.organizerIds.length} organizer{formData.organizerIds.length !== 1 ? 's' : ''} selected
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Media and Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="md:col-span-2">
              <h3 className="text-xl font-semibold text-blue-900 mb-4">Media and Links</h3>
            </div>

            <div className="md:col-span-2">
              <ImageUpload
                currentImage={formData.bannerUrl}
                onImageChange={(url) => setFormData({ ...formData, bannerUrl: url })}
                uploadType="event-banner"
                label="Event Banner"
                aspectRatio="16/9"
                height="h-64"
                maxSizeMB={10}
              />
            </div>

            <div className="md:col-span-2">
              <ImageUpload
                currentImage={formData.logoUrl}
                onImageChange={(url) => setFormData({ ...formData, logoUrl: url })}
                uploadType="event-logo"
                label="Event Logo"
                aspectRatio="1/1"
                height="h-48"
                maxSizeMB={5}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Facebook Link
              </label>
              <input
                type="url"
                value={formData.facebookLink}
                onChange={(e) => setFormData({...formData, facebookLink: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                placeholder="https://facebook.com/..."
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">
                Website Link
              </label>
              <input
                type="url"
                value={formData.websiteLink}
                onChange={(e) => setFormData({...formData, websiteLink: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Agenda */}
          <div className="grid grid-cols-1 gap-6 mt-8">
            <div className="md:col-span-2">
              <h3 className="text-xl font-semibold text-blue-900 mb-4">Program</h3>
            </div>
            <div className="space-y-4">
              <ImageUpload
                currentImage={formData.programImageUrl}
                onImageChange={(url) => setFormData({ ...formData, programImageUrl: url })}
                uploadType="event-program"
                label="Program/Agenda Image"
                aspectRatio="4/3"
                height="h-56"
                maxSizeMB={10}
              />
            </div>
          </div>

          {/* Sponsors */}
          <div className="grid grid-cols-1 gap-6 mt-8">
            <div className="md:col-span-2">
              <h3 className="text-xl font-semibold text-blue-900 mb-4">Sponsors</h3>
            </div>
            <div className="space-y-4">
              {(formData.sponsors || []).map((sp: any, idx: number) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end p-4 rounded-xl border border-blue-100">
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-2">Name</label>
                    <input
                      type="text"
                      value={sp.name || ''}
                      onChange={(e) => {
                        const next = [...(formData.sponsors || [])];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setFormData({ ...formData, sponsors: next });
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                      placeholder="Sponsor name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-2">Tier</label>
                    <input
                      type="text"
                      value={sp.tier || ''}
                      onChange={(e) => {
                        const next = [...(formData.sponsors || [])];
                        next[idx] = { ...next[idx], tier: e.target.value };
                        setFormData({ ...formData, sponsors: next });
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                      placeholder="e.g., Organizer, Platinum, Gold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-2">Logo URL</label>
                    <input
                      type="url"
                      value={sp.logoUrl || ''}
                      onChange={(e) => {
                        const next = [...(formData.sponsors || [])];
                        next[idx] = { ...next[idx], logoUrl: e.target.value };
                        setFormData({ ...formData, sponsors: next });
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                      placeholder="https://...logo.png"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(formData.sponsors || [])];
                        next.splice(idx, 1);
                        setFormData({ ...formData, sponsors: next });
                      }}
                      className="px-4 py-2 rounded-lg border border-gray-300"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setFormData({ ...formData, sponsors: [...(formData.sponsors || []), { name: '', tier: '', logoUrl: '' }] })}
                className="px-4 py-2 rounded-lg border border-blue-200 text-blue-900 hover:bg-blue-50 w-full md:w-auto"
              >
                Add Sponsor
              </button>
            </div>
          </div>

          {/* Pricing & Ratings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">Price Amount</label>
              <input
                type="number"
                value={formData.priceAmount}
                onChange={(e) => setFormData({ ...formData, priceAmount: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-blue-900 mb-3">Currency</label>
              <input
                type="text"
                value={formData.priceCurrency}
                onChange={(e) => setFormData({ ...formData, priceCurrency: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                placeholder="Dt"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isFree}
                onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                className="w-4 h-4 text-blue-600"
              />
              <label className="text-sm font-bold text-blue-900">Free Event</label>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-6 pt-6 border-t border-blue-100">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 text-gray-600 hover:text-gray-800 font-semibold transition-all duration-300 hover:bg-gray-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              {event ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;