"use client"

import type React from "react"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Building, GraduationCap, Users, CheckCircle } from "lucide-react"
import { useParams } from "react-router-dom"
import { useToast } from "@/hooks/use-toast"
import { useAuthStatus } from "@/hooks/useAuthStatus"
import { LoginPrompt } from "@/components/auth/LoginPrompt"
import publicApi from "@/services/publicApi"
import { registrationApi } from "@/services/registrationApi"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Calendar as CalendarIcon } from "lucide-react"

type DynamicAnswers = Record<string, any>

export function RegistrationForm({ eventIdOrSlug }: { eventIdOrSlug?: string }) {
  const params = useParams()
  const routeEventId = (params as any)?.id || (params as any)?.eventId || (params as any)?.idOrSlug
  const effectiveEventId = useMemo(() => eventIdOrSlug || routeEventId, [eventIdOrSlug, routeEventId])

  const { toast } = useToast()
  const { isAuthenticated, isLoading: authLoading } = useAuthStatus()
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [enrollmentForm, setEnrollmentForm] = useState<any | null>(null)
  const [answers, setAnswers] = useState<DynamicAnswers>({})

  // legacy fallback state kept for compatibility if needed in the future
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    jobTitle: "",
    attendeeType: "",
    dietaryRestrictions: "",
    newsletter: false,
    terms: false,
  })

  useEffect(() => {
    const fetchEnrollment = async () => {
      if (!effectiveEventId) return
      setIsFetching(true)
      try {
        const form = await publicApi.getEnrollmentForm(String(effectiveEventId))
        setEnrollmentForm(form)
      } catch (err) {
        setEnrollmentForm(null)
      } finally {
        setIsFetching(false)
      }
    }
    fetchEnrollment()
  }, [effectiveEventId])

  const upsertAnswer = (key: string, value: any) => {
    setAnswers(prev => ({ ...prev, [key]: value }))
  }

  const slugify = (input: string) => String(input || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")

  const normalizeKey = (field: any, index: number) => field.name || (field.label ? slugify(field.label) : `field_${index}`)

  const parseOptions = (opts: any): string[] => {
    if (!opts) return []
    if (Array.isArray(opts)) return opts.map(String)
    if (typeof opts === "string") {
      try { const arr = JSON.parse(opts); return Array.isArray(arr) ? arr.map(String) : String(opts).split(",").map(s => s.trim()).filter(Boolean) } catch { return String(opts).split(",").map(s => s.trim()).filter(Boolean) }
    }
    return []
  }

  const isBranchField = (field: any) => /branch/i.test(`${field?.name || ""} ${field?.label || ""}`)
  const getBranchOptions = () => [
    "-- Select your branch --",
    "IEEE ENET'Com Student Branch",
    "IEEE ENIG Student Branch",
    "IEEE ENISo Student Branch",
    "IEEE ENIT Student Branch",
    "IEEE ESPRIT Student Branch",
    "Other",
  ]
  const isGenderField = (field: any) => /gender/i.test(`${field?.name || ""} ${field?.label || ""}`)
  const getGenderOptions = () => ["Male", "Female", "Other", "Prefer not to say"]
  const isDateField = (field: any) => /\bdate\b/i.test(`${field?.name || ""} ${field?.label || ""}`)

  const requiredFields = useMemo(() => {
    return (enrollmentForm?.fields || []).filter((f: any) => String(f.type || "").toLowerCase() !== "header" && !!f.required)
  }, [enrollmentForm])

  const hasTermsField = useMemo(() => {
    const termsIdx = (enrollmentForm?.fields || []).findIndex((f: any) => String(f.type || "").toLowerCase() === "checkbox" && /terms|privacy/i.test(`${f.name || ""} ${f.label || ""}`))
    return termsIdx !== -1
  }, [enrollmentForm])

  const isValid = useMemo(() => {
    // If no form loaded yet, not valid
    if (!enrollmentForm?.fields?.length) return false
    // Validate required fields
    for (let i = 0; i < enrollmentForm.fields.length; i++) {
      const field = enrollmentForm.fields[i]
      const type = String(field.type || "").toLowerCase()
      if (type === "header") continue
      if (!field.required) continue
      const key = normalizeKey(field, i)
      const value = answers[key]
      if (type === "checkbox") {
        if (value !== true) return false
      } else {
        if (value === undefined || value === null || String(value).trim() === "") return false
      }
    }
    // If organizer didn't include a terms checkbox, enforce our own terms acceptance
    if (!hasTermsField && answers.terms !== true) return false
    return true
  }, [answers, enrollmentForm, hasTermsField])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!effectiveEventId) {
      toast({ title: "Missing event", description: "No event identifier provided.", variant: "destructive" })
      return
    }
    if (!isValid) {
      toast({ title: "Form incomplete", description: "Please complete all required fields.", variant: "destructive" })
      return
    }

    setIsLoading(true)
    try {
      const payload: Record<string, any> = {
        formId: enrollmentForm?._id || enrollmentForm?.id,
        answers,
      }
      await registrationApi.submitRegistration(String(effectiveEventId), payload)
    setIsSubmitted(true)
      toast({ title: "Registration submitted", description: "You'll receive a confirmation email shortly." })
    } catch (error) {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  // Show authentication prompt if not logged in
  if (!isAuthenticated && !authLoading) {
    return (
      <LoginPrompt 
        title="Login Required for Registration"
        description="Please log in to your account to register for this event."
      />
    );
  }

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading registration form...</p>
        </CardContent>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4 sm:p-6">
        <Card className="border border-gray-200 shadow-sm bg-white">
          <CardContent className="flex flex-col items-center p-8 sm:p-12 text-center">
            <div className="p-4 bg-green-50 rounded-full border border-green-200 mb-6">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold text-gray-900">Registration Successful!</h2>
            <p className="mb-6 text-lg text-gray-600 leading-relaxed">
              Thank you for registering for the IEEE AI/ML Conference. You'll receive a confirmation email shortly with all the details.
            </p>
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
              <span className="text-sm text-gray-500">Registration ID:</span>
              <Badge className="bg-gray-900 text-white font-mono text-sm px-3 py-1">
                IEEE2024-{Math.random().toString(36).substr(2, 9).toUpperCase()}
              </Badge>
            </div>

            {/* Additional info */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg w-full">
              <div className="text-sm text-blue-800">
                <div className="font-semibold mb-2">What's Next?</div>
                <div className="space-y-1">
                  <div>• Check your email for confirmation details</div>
                  <div>• You'll receive event updates and schedule information</div>
                  <div>• Join our community for networking opportunities</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      {/* Elegant Header Design */}
      <div className="mb-8">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                <Users className="w-6 h-6 text-gray-700" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                  Event Registration
                </h1>
                <p className="text-gray-600 text-sm sm:text-base">
                  Join us for the IEEE International Conference on AI & Machine Learning
                </p>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
              <span>Personal Information</span>
              <div className="w-8 h-px bg-gray-200"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <span>Registration Details</span>
              <div className="w-8 h-px bg-gray-200"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <span>Complete</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {isFetching && (
              <div className="text-center text-sm text-muted-foreground">Loading registration form...</div>
            )}
            {/* Dynamic Custom Enrollment Fields */}
            {enrollmentForm?.fields?.length ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                  <Users className="h-5 w-5 text-gray-700" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Registration Details</h3>
              </div>
                {enrollmentForm.fields.map((field: any, index: number) => {
                  const key = normalizeKey(field, index)
                  const type = String(field.type || "text").toLowerCase()
                  const required = !!field.required
                  if (type === "header") {
                    return (
                      <div key={index} className="pt-4 border-t border-primary/10">
                        <h4 className="text-base font-semibold">{field.label}</h4>
                        {field.description ? (
                          <p className="text-sm text-muted-foreground">{field.description}</p>
                        ) : null}
                </div>
                    )
                  }
                  if (
                    type === "select" ||
                    (isBranchField(field) && (!field.options || parseOptions(field.options).length === 0)) ||
                    isGenderField(field)
                  ) {
                    const options = isBranchField(field) && (!field.options || parseOptions(field.options).length === 0)
                      ? getBranchOptions()
                      : isGenderField(field) && (!field.options || parseOptions(field.options).length === 0)
                      ? getGenderOptions()
                      : parseOptions(field.options)
                    return (
                      <div key={index} className="space-y-2">
                        <Label htmlFor={key}>{field.label}{required ? " *" : ""}</Label>
                        <Select value={(answers[key] as string) || ""} onValueChange={(v) => upsertAnswer(key, v)}>
                  <SelectTrigger className="border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200 bg-white">
                            <SelectValue placeholder={`Select ${String(field.label || key).toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                            {options.map((opt, i) => (
                              <SelectItem key={i} value={opt}>{opt}</SelectItem>
                            ))}
                  </SelectContent>
                </Select>
              </div>
                    )
                  }
                  if (["multiselect", "multi_select", "multi select"].includes(type)) {
                    const options = parseOptions(field.options)
                    return (
                      <div key={index} className="space-y-2">
                        <Label htmlFor={key}>{field.label}{required ? " *" : ""}</Label>
                        <select
                          id={key}
                          multiple
                          className="w-full rounded-lg border-2 border-gray-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-500 transition-all duration-200 bg-white"
                          value={Array.isArray(answers[key]) ? answers[key] : []}
                          onChange={(e) => {
                            const selected = Array.from(e.currentTarget.selectedOptions).map(o => o.value)
                            upsertAnswer(key, selected)
                          }}
                        >
                          {options.map((opt, i) => (
                            <option key={i} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    )
                  }
                  if (["radio", "radio_buttons", "radio buttons"].includes(type)) {
                    const options = parseOptions(field.options)
                    return (
                      <div key={index} className="space-y-2">
                        <Label>{field.label}{required ? " *" : ""}</Label>
                        <RadioGroup value={(answers[key] as string) || ""} onValueChange={(v) => upsertAnswer(key, v)}>
                          {options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-2">
                              <RadioGroupItem id={`${key}_${i}`} value={opt} />
                              <Label htmlFor={`${key}_${i}`}>{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
            </div>
                    )
                  }
                  if (["checkboxes", "checkbox_group", "checkbox group"].includes(type)) {
                    const options = parseOptions(field.options)
                    const selected: string[] = Array.isArray(answers[key]) ? answers[key] : []
                    return (
                      <div key={index} className="space-y-2">
                        <Label>{field.label}{required ? " *" : ""}</Label>
              <div className="space-y-2">
                          {options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-2">
                              <Checkbox
                                id={`${key}_cb_${i}`}
                                checked={selected.includes(opt)}
                                onCheckedChange={(c) => {
                                  const next = new Set(selected)
                                  if (c) next.add(opt); else next.delete(opt)
                                  upsertAnswer(key, Array.from(next))
                                }}
                              />
                              <Label htmlFor={`${key}_cb_${i}`}>{opt}</Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  }
                  if (["file", "file_upload", "file upload"].includes(type)) {
                    return (
                      <div key={index} className="space-y-2">
                        <Label htmlFor={key}>{field.label}{required ? " *" : ""}</Label>
                        <Input id={key} type="file" onChange={(e) => upsertAnswer(key, e.currentTarget.files?.[0] || null)} className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100" />
                      </div>
                    )
                  }
                  if (type === "hidden") {
                    if (answers[key] === undefined && field.value !== undefined) {
                      upsertAnswer(key, field.value)
                    }
                    return null
                  }
                  if (["consent", "consent_checkbox", "consent checkbox"].includes(type)) {
                    return (
                      <div key={index} className="flex items-center space-x-2">
                        <Checkbox id={key} checked={Boolean(answers[key])} onCheckedChange={(c) => upsertAnswer(key, Boolean(c))} required />
                        <Label htmlFor={key} className="text-sm">{field.label || "I agree"}</Label>
              </div>
                    )
                  }
                  if (type === "checkbox") {
                    return (
                      <div key={index} className="flex items-center space-x-2">
                        <Checkbox id={key} checked={Boolean(answers[key])} onCheckedChange={(c) => upsertAnswer(key, Boolean(c))} />
                        <Label htmlFor={key} className="text-sm">{field.label}</Label>
            </div>
                    )
                  }
                  if (["date","date_picker","date picker","datepicker"].includes(type) || isDateField(field)) {
                    const current = (answers[key] as string) || ""
                    const dateVal = current ? new Date(current) : undefined
                    return (
                      <div key={index} className="space-y-2">
                        <Label htmlFor={key}>{field.label}{required ? " *" : ""}</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" type="button" className="w-full justify-start text-left font-normal border-2 border-gray-200 rounded-lg hover:bg-gray-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200 h-11">
                              <CalendarIcon className="mr-2 h-4 w-4 text-gray-500" />
                              <span className="text-gray-800">{dateVal ? dateVal.toLocaleDateString() : `Pick a date`}</span>
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={dateVal}
                              onSelect={(d: Date | undefined) => upsertAnswer(key, d ? d.toISOString().split('T')[0] : "")}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    )
                  }
                  const inputType = type === "email" ? "email" : type === "tel" ? "tel" : type === "number" ? "number" : "text"
                  return (
                    <div key={index} className="space-y-2">
                      <Label htmlFor={key}>{field.label}{required ? " *" : ""}</Label>
                      {type === "textarea" ? (
                        <Textarea
                        id={key}
                        value={(answers[key] as string) || ""}
                        onChange={(e) => upsertAnswer(key, e.target.value)}
                        rows={3}
                        className="w-full border-2 border-gray-200 rounded-lg p-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200"
                      />
                      ) : (
                        <Input
                          id={key}
                          type={inputType}
                          value={(answers[key] as string) || ""}
                          onChange={(e) => upsertAnswer(key, e.target.value)}
                          className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200"
                          required={required}
                        />
                      )}
                </div>
                  )
                })}
                {/* Add terms checkbox if the organizer didn't include one */}
                {!hasTermsField && (
                <div className="flex items-center space-x-2">
                    <Checkbox id="terms" checked={Boolean(answers.terms)} onCheckedChange={(c) => upsertAnswer("terms", Boolean(c))} required />
                    <Label htmlFor="terms" className="text-sm">I agree to the Terms and Conditions and Privacy Policy *</Label>
                </div>
                )}
              </div>
            ) : null}

            {/* Registration Fee Info */}
            <Card className="border border-gray-200 shadow-sm bg-gray-50/50">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gray-100 rounded-lg border border-gray-200">
                    <span className="text-sm">💰</span>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Registration Fees</h4>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center py-2 px-3 bg-white rounded-lg border border-gray-200">
                    <span className="text-gray-700">IEEE Members:</span>
                    <span className="font-bold text-gray-900">$299</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-3 bg-white rounded-lg border border-gray-200">
                    <span className="text-gray-700">Non-Members:</span>
                    <span className="font-bold text-gray-900">$399</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-3 bg-white rounded-lg border border-gray-200">
                    <span className="text-gray-700">Students:</span>
                    <span className="font-bold text-gray-900">$149</span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <span className="text-blue-600 font-medium">Early Bird Special:</span> 20% discount available until March 1st
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button
              type="submit"
              className={`w-full py-4 px-6 h-auto font-bold text-lg transition-all duration-200 ${
                isLoading || isFetching || !isValid
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-900 hover:bg-gray-800 text-white shadow-lg hover:shadow-xl'
              }`}
              disabled={isLoading || isFetching || !isValid}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                  <span>Submitting Registration...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 mr-3" />
                  <span>Complete Registration</span>
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
