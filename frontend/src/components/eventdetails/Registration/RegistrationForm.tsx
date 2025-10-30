import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { registrationApi } from '@/services/registrationApi';

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  helpText?: string;
  options?: string[] | string;
  name?: string;
  value?: any;
}

interface RegistrationFormProps {
  eventId: number | string;
  fields: FormField[];
  formId?: string;
  theme?: {
    primaryColor: string;
    logo: string;
    banner: string;
    title: string;
    subtitle: string;
  };
  onSuccess?: () => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  eventId,
  fields,
  formId,
  theme,
  onSuccess
}) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateField = (fieldId: string, value: any, field: FormField) => {
    const newErrors = { ...errors };

    if (field.required && (!value || value === '')) {
      newErrors[fieldId] = `${field.label} is required`;
    } else if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        newErrors[fieldId] = 'Please enter a valid email address';
      } else {
        delete newErrors[fieldId];
      }
    } else {
      delete newErrors[fieldId];
    }

    setErrors(newErrors);
  };

  const handleInputChange = (fieldId: string, value: any, field?: FormField) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));

    if (field) {
      validateField(fieldId, value, field);
    }
  };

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

  const isBranchField = (field: FormField) => /branch/i.test(`${field?.name || ''} ${field?.label || ''}`);
  const branchOptions = [
    "-- Select your branch --",
    "IEEE ENET'Com Student Branch",
    'IEEE ENIG Student Branch',
    'IEEE ENISo Student Branch',
    'IEEE ENIT Student Branch',
    'IEEE ESPRIT Student Branch',
    'Other',
  ];

  const isGenderField = (field: FormField) => /gender/i.test(`${field?.name || ''} ${field?.label || ''}`);
  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    const requiredFields = fields.filter(field => field.required);
    const missingFields = requiredFields.filter(field => !formData[field.id]);
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.map(f => f.label).join(', ')}`);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = formId ? { formId, answers: formData } : formData;
      await registrationApi.submitRegistration(eventId, payload);
      toast.success('Registration submitted successfully!');
      onSuccess?.();
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Failed to submit registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    const { id, type, label, placeholder, required, helpText, options } = field;
    const value = formData[id] || '';

    switch (type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'number':
      case 'date':
        return (
          <div key={id} className="space-y-2">
            <Label htmlFor={id}>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={id}
              type={type}
              placeholder={placeholder}
              value={value}
              onChange={(e) => handleInputChange(id, e.target.value)}
              required={required}
            />
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'longtext':
        return (
          <div key={id} className="space-y-2">
            <Label htmlFor={id}>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id={id}
              placeholder={placeholder}
              value={value}
              onChange={(e) => handleInputChange(id, e.target.value)}
              required={required}
              rows={4}
            />
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'select':
      case 'gender':
        return (
          <div key={id} className="space-y-2">
            <Label htmlFor={id}>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <Select value={value} onValueChange={(val) => handleInputChange(id, val)}>
              <SelectTrigger>
                <SelectValue placeholder={placeholder || "Select an option"} />
              </SelectTrigger>
              <SelectContent>
                {(isGenderField(field) && (!options || parseOptions(options).length === 0)
                  ? genderOptions
                  : isBranchField(field) && (!options || parseOptions(options).length === 0)
                  ? branchOptions
                  : parseOptions(options)
                ).map((option, index) => (
                  <SelectItem key={index} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'multiselect':
        return (
          <div key={id} className="space-y-2">
            <Label htmlFor={id}>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <select
              id={id}
              multiple
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={Array.isArray(value) ? value : []}
              onChange={(e) => {
                const selected = Array.from(e.currentTarget.selectedOptions).map(o => o.value);
                handleInputChange(id, selected);
              }}
            >
              {parseOptions(options).map((option, index) => (
                <option key={index} value={option}>{option}</option>
              ))}
            </select>
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'radio':
        return (
          <div key={id} className="space-y-2">
            <Label>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <RadioGroup value={value} onValueChange={(val) => handleInputChange(id, val)}>
              {parseOptions(options).map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem id={`${id}-${index}`} value={option} />
                  <Label htmlFor={`${id}-${index}`} className="text-sm font-normal">{option}</Label>
                </div>
              ))}
            </RadioGroup>
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'checkbox':
        return (
          <div key={id} className="space-y-2">
            <Label>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <div className="space-y-2">
              {parseOptions(options).map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${id}-${index}`}
                    checked={Array.isArray(value) ? value.includes(option) : false}
                    onCheckedChange={(checked) => {
                      const currentValues = Array.isArray(value) ? value : [];
                      if (checked) {
                        handleInputChange(id, [...currentValues, option]);
                      } else {
                        handleInputChange(id, currentValues.filter((v: string) => v !== option));
                      }
                    }}
                  />
                  <Label htmlFor={`${id}-${index}`} className="text-sm font-normal">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'file':
      case 'file_upload':
      case 'fileupload':
      case 'file upload':
        return (
          <div key={id} className="space-y-2">
            <Label htmlFor={id}>
              {label} {required && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={id}
              type="file"
              onChange={(e) => handleInputChange(id, e.target.files?.[0])}
              required={required}
            />
            {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
          </div>
        );

      case 'header':
        return (
          <h2 key={id} className="text-xl font-semibold text-gray-800 border-b border-gray-200 pb-2 mt-4 mb-2">
            {label}
          </h2>
        );

      case 'consent':
        return (
          <div key={id} className="flex items-start space-x-2">
            <Checkbox
              id={id}
              checked={value}
              onCheckedChange={(checked) => handleInputChange(id, checked)}
              required={required}
            />
            <div className="space-y-1">
              <Label htmlFor={id} className="text-sm font-normal">
                {label} {required && <span className="text-red-500">*</span>}
              </Label>
              {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
            </div>
          </div>
        );

      case 'hidden':
        return (
          <input
            key={id}
            type="hidden"
            name={id}
            value={value}
          />
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {fields.map(field => renderField(field))}
      
      <div className="pt-4">
        <Button 
          type="submit" 
          className="w-full"
          disabled={isSubmitting}
          style={{ backgroundColor: theme?.primaryColor }}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Registration'}
        </Button>
      </div>
    </form>
  );
};
