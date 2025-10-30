"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  CalendarDays,
  MapPin,
  Clock,
  Users,
  ExternalLink,
  Facebook,
  Globe,
  Share2,
  Bookmark,
  Download,
  Star,
  Award,
  ArrowLeft,
  MessageSquare,
  BookOpen,
  Bed,
  FileText,
  CheckCircle,
  Trash2,
  AlertTriangle,
} from "lucide-react"
import { Link, useParams, useNavigate } from "react-router-dom"
import publicApi from "@/services/publicApi"
import api from "@/services/api"
import { PostsManager } from "@/components/eventdetails/post"
import { useAuthStatus } from "@/hooks/useAuthStatus"
import { getImageUrl } from "@/utils/imageUtils"
import { AttendeeFeedback } from "@/components/eventp/AttendeeFeedback"
import { MyEnrollment } from "@/components/eventp/MyEnrollment"
import { MyWorkshops } from "@/components/eventp/MyWorkshops"
import { MyRoom } from "@/components/eventp/MyRoom"
import { toast } from "sonner"

export function EventPage() {
  const { idOrSlug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStatus()
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const [userRegistrationStatus, setUserRegistrationStatus] = useState<string | null>(null)
  const [openPopup, setOpenPopup] = useState<string | null>(null)
  
  const [eventData, setEventData] = useState<any>({
    title: "",
    description: "",
    date: "",
    location: "",
    locationLink: "",
    bannerUrl: "",
    logoUrl: "",
    category: "",
    type: "",
    eventTag: "",
    registrationLink: "",
    capacity: 0,
    registered: 0,
    rating: 0,
    reviews: 0,
    price: { amount: 0, currency: "", isFree: false },
    organizer: { name: "", avatar: "", photo: "", organization: "" },
    programImageUrl: "",
    organizers: [],
    speakers: [],
    sponsors: [],
    facebookLink: "",
    websiteLink: "",
    agenda: null,
    resources: null,
    enrollmentForm: null,
  })
  
  // Check if event is completed and user can give feedback
  const isEventCompleted = new Date(eventData.date) < new Date()
  const canShowFeedbackTab = isAuthenticated && 
    userRegistrationStatus === 'CONFIRMED' &&
    isEventCompleted
  
  // Check if user can see enrollment details (only for confirmed users)
  const canShowEnrollmentTabs = isAuthenticated && 
    userRegistrationStatus === 'CONFIRMED'
  
  // Check if event supports workshops and rooming (conferences/congress)
  const supportsWorkshopsAndRooming = eventData?.type === 'CONFERENCE' || eventData?.type === 'CONGRESS'

  useEffect(() => {
    const getPrimaryOrganizer = (raw: any) => {
      // Collect possible organizer sources and normalize to a flat array
      const arrays = [
        raw?.organizerIds,
        raw?.organizers,
        raw?.organizersRel,
        raw?.hosts,
      ].filter(Boolean) as any[]

      let list: any[] = []
      arrays.forEach((arr) => {
        if (Array.isArray(arr)) list = list.concat(arr)
      })

      // Also consider single object references
      const singles = [raw?.organizer, raw?.hostOrganizer, raw?.mainOrganizer, raw?.createdBy].filter(Boolean)
      list = list.concat(singles)

      if (list.length === 0) {
        // Fallback to flat fields commonly used in various payloads
        const flatName = raw?.organizerName || raw?.hostName || raw?.host || raw?.createdByName || ''
        const flatPhoto = raw?.organizerPhoto || raw?.organizerAvatar || raw?.organizerLogoUrl || raw?.logoUrl || raw?.eventLogoUrl || ''
        const flatOrg = raw?.organizerOrganization || raw?.organization || raw?.org || ''
        if (flatName || flatPhoto || flatOrg) {
          return { name: String(flatName || ''), avatar: String(flatPhoto || ''), photo: String(flatPhoto || ''), organization: String(flatOrg || '') }
        }
        return { name: '', avatar: '', photo: '', organization: '' }
      }

      // Prefer host if marked
      const host = list.find((o: any) => o?.isHost || o?.role === 'HOST') || list[0]
      const inner = host?.organizer || host?.profile || host?.organizerProfile || host?.organizerId || host

      const name = inner?.name || inner?.fullName || inner?.displayName || inner?.organizationName || inner?.company || host?.name || ''
      const photo = inner?.photo || inner?.avatar || inner?.logoUrl || inner?.logo || inner?.imageUrl || host?.photo || ''
      const organization = inner?.organization || inner?.company || inner?.orgName || inner?.affiliation || host?.organization || ''

      return { name, avatar: photo, photo, organization }
    }
    const load = async () => {
      if (!idOrSlug) return
      try {
        const parsedId = Number(idOrSlug)
        const data = Number.isNaN(parsedId)
          ? await publicApi.getEventBySlug(String(idOrSlug))
          : await publicApi.getEventById(parsedId)
        
        console.log('Event data loaded:', data) // Debug log
        
        // Fetch enrollment form data using the route param directly (supports _id, slug, or numeric)
        let enrollmentForm = null
        try {
          enrollmentForm = await publicApi.getEnrollmentForm(String(idOrSlug))
          console.log('Enrollment form loaded:', enrollmentForm)
        } catch (error) {
          console.log('No enrollment form found for this event')
        }
        // Build organizers list from available shapes
        const organizersList = ((data as any).organizerIds || (data as any).organizers || [])
          .map((o: any) => {
            if (typeof o === 'string') return null
            const inner = o?.organizer || o
            return {
              name: inner?.name || '',
              role: 'Organizer',
              avatar: inner?.photo || inner?.logoUrl || '',
              organization: inner?.organization || '',
            }
          })
          .filter(Boolean) as { name: string; role: string; avatar?: string; organization?: string }[]

        // Try to fetch a primary organizer profile by creator/owner or organizerIds
        let primaryOrganizer = getPrimaryOrganizer(data)

        // Build candidate IDs: creator or first organizer id
        const candidateIds: string[] = []
        const pickId = (val: any) => (typeof val === 'string' ? val : (val?._id || val?.id))
        const fromCreator = pickId((data as any).createdBy || (data as any).ownerId || (data as any).organizerId)
        if (fromCreator) candidateIds.push(String(fromCreator))
        const orgIdsArr = Array.isArray((data as any).organizerIds) ? (data as any).organizerIds : []
        if (orgIdsArr.length > 0) {
          const firstId = pickId(orgIdsArr[0])
          if (firstId) candidateIds.push(String(firstId))
        }

        if (candidateIds.length > 0) {
          try {
            const prof = await publicApi.getOrganizerProfile(candidateIds[0])
            if (prof) {
              // Update the primaryOrganizer object with profile data and ID
              primaryOrganizer = {
                ...primaryOrganizer,
                _id: prof._id, // Add the _id field from the fetched profile
                id: prof._id,  // Also set id field for compatibility
                name: prof.name || primaryOrganizer?.name || '',
                photo: prof.photo || primaryOrganizer?.photo || '',
                avatar: prof.photo || primaryOrganizer?.avatar || '',
                organization: prof.organization || primaryOrganizer?.organization || '',
              } as any; // Type assertion to fix TypeScript error
              console.log('✅ Enhanced organizer with profile data:', primaryOrganizer);
            }
          } catch (error) {
            console.log('❌ Failed to fetch organizer profile:', error);
          }
        }

        // Fallback to list if still missing name/photo
        if ((!primaryOrganizer?.name && organizersList.length > 0) || (!primaryOrganizer?.photo && organizersList.length > 0)) {
          const fromList = organizersList[0]
          primaryOrganizer = {
            name: primaryOrganizer?.name || fromList.name,
            photo: primaryOrganizer?.photo || fromList.avatar,
            avatar: primaryOrganizer?.avatar || fromList.avatar,
            organization: primaryOrganizer?.organization || fromList.organization || '',
          }
        }

        const mapped = {
          title: data.title || '',
          description: data.description || '',
          date: data.date ? new Date(data.date).toLocaleDateString() : '',
          location: data.location || '',
          // Store the locationLink as-is (no conversion needed)
          locationLink: data.locationLink || '',
          bannerUrl: data.bannerUrl || '',
          logoUrl: data.logoUrl || '',
          category: data.category || '',
          type: data.type || '',
          eventTag: data.eventTag || '',
          registrationLink: data.registrationLink || "",
          capacity: data.capacity || 0,
          registered: data._count?.registrations || 0,
          rating: data.rating || 0,
          reviews: data.reviews || 0,
          price: {
            amount: data.priceAmount || 0,
            currency: data.priceCurrency || 'Dt',
            isFree: !!data.isFree,
          },
          organizer: primaryOrganizer,
          programImageUrl: data.programImageUrl || "",
          organizers: organizersList,
          speakers: ((data as any).speakers || []).map((s: any) => ({
            name: s.name || '',
            photo: s.photo || '',
            title: s.title || '',
            bio: s.bio || '',
            rating: 4.8,
            isManual: !s.speakerId // Mark as manual if no speakerId
          })),
          sponsors: (data.sponsorsRel || data.sponsors || []).map((s: any) => ({ 
            name: s.name || '', 
            tier: s.tier || 'General', 
            logoUrl: s.logoUrl || '' 
          })),
          facebookLink: data.facebookLink || "",
          websiteLink: data.websiteLink || "",
          agenda: data.agenda || null,
          resources: data.resources || null,
          enrollmentForm: enrollmentForm || null,
        }
        console.log('Raw event data from API:', data)
        console.log('Mapped event data:', mapped)
        console.log('Enrollment form data:', mapped.enrollmentForm)
        console.log('🗺️ LocationLink from API:', data.locationLink)
        console.log('🗺️ LocationLink mapped:', mapped.locationLink)
        setEventData(mapped)
      } catch {}
    }
    load()
  }, [idOrSlug])

  // Check user registration status
  useEffect(() => {
    const checkUserRegistrationStatus = async () => {
      if (!isAuthenticated || !user?.id || !idOrSlug) {
        setUserRegistrationStatus(null)
        return
      }

      try {
        const status = await publicApi.getMyRegistrationStatus(idOrSlug)
        setUserRegistrationStatus(status.status)
      } catch (error) {
        // User is not registered
        setUserRegistrationStatus(null)
        console.log('User not registered for this event')
      }
    }

    checkUserRegistrationStatus()
  }, [isAuthenticated, user?.id, idOrSlug])

  const registrationProgress = (eventData.registered / (eventData.capacity || 1)) * 100
  
  // Debug locationLink changes
  useEffect(() => {
     console.log('🗺️ LocationLink in eventData (updated):', eventData.locationLink)
  }, [eventData.locationLink])
  
  const isRegistrationAvailable = !!(
    eventData.enrollmentForm && (
      (eventData.enrollmentForm.fields && eventData.enrollmentForm.fields.length > 0) ||
      (eventData.enrollmentForm.fieldIds && eventData.enrollmentForm.fieldIds.length > 0)
    )
  )
  
  const handleRegistrationClick = () => {
    // If user is already registered, don't allow registration
    if (userRegistrationStatus === 'CONFIRMED' || userRegistrationStatus === 'PENDING') {
      toast.error('You are already registered for this event!')
      return
    }
    
    if (idOrSlug) {
      navigate(`/event/${idOrSlug}/register`)
    }
  }

  const handleCancelRegistration = async () => {
    if (!idOrSlug) return
    
    // Show confirmation dialog
    const confirmed = window.confirm(
      'Are you sure you want to cancel your registration for this event? This action cannot be undone.'
    )
    
    if (!confirmed) return
    
    try {
      await publicApi.cancelMyRegistration(idOrSlug)
      setUserRegistrationStatus(null)
      toast.success('Registration canceled successfully')
    } catch (error) {
      console.error('Error canceling registration:', error)
      toast.error('Failed to cancel registration. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="relative h-[70vh] sm:h-[80vh] lg:h-[85vh] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${getImageUrl(eventData.bannerUrl)}')` }}
        >
          {/* More white gradient overlay for stronger transition */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/60 to-white/100" />
        </div>

        {/* Go Back Button */}
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
          <Button
            size="icon"
            variant="ghost"
            className="bg-white hover:bg-gray-100 border border-gray-300 w-10 h-10 sm:w-12 sm:h-12"
            onClick={() => navigate('/feed')}
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 text-gray-800" />
          </Button>
        </div>

        {/* Minimal Floating Actions */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex gap-2">
          <Button
            size="icon"
            variant="ghost"
            className="bg-white hover:bg-gray-100 border border-gray-300 w-10 h-10 sm:w-12 sm:h-12"
            onClick={() => setIsBookmarked(!isBookmarked)}
          >
            <Bookmark className={`h-4 w-4 sm:h-5 sm:w-5 ${isBookmarked ? "fill-current text-yellow-400" : "text-gray-800"}`} />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="bg-white hover:bg-gray-100 border border-gray-300 w-10 h-10 sm:w-12 sm:h-12"
          >
            <Share2 className="h-4 w-4 sm:h-5 sm:w-5 text-gray-800" />
          </Button>
        </div>
       

        {/* Streamlined Hero Content */}
        <div className="relative z-10 flex h-full items-center">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-5xl">
              {/* Enhanced Badge Row */}
              <div className="mb-6 sm:mb-10 flex flex-wrap gap-2 sm:gap-4">
                <Badge variant="secondary" className="bg-white text-gray-800 px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold rounded-full">
                  {eventData.category}
                </Badge>
                <Badge variant="outline" className="border-gray-300 text-gray-800 bg-white px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold rounded-full">
                  {eventData.eventTag}
                </Badge>
              </div>

              {/* Title + Logo + Date/Location in one row */}
              <div className="mb-8 sm:mb-12 flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                <img
                  src={getImageUrl(eventData.logoUrl || eventData.organizer?.photo || eventData.organizer?.avatar)}
                  alt="Event Logo"
                  className="h-16 sm:h-20 md:h-24 lg:h-28 xl:h-32 w-auto object-contain drop-shadow-lg bg-white p-2 sm:p-2.5 md:p-3 rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <h1 className="mb-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight text-black break-words">
                    {eventData.title}
                  </h1>
                  {/* Enhanced Event Details */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:gap-6 lg:gap-12">
                    <div className="flex items-center gap-3 sm:gap-4 text-gray-800">
                      <div className="p-2 sm:p-3 bg-white rounded-full">
                        <CalendarDays className="h-6 w-6 sm:h-8 sm:w-8 text-gray-800" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-600 uppercase tracking-wide">Date</p>
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold">{eventData.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 text-gray-800">
                      <div className="p-2 sm:p-3 bg-white rounded-full">
                        <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-gray-800" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-600 uppercase tracking-wide">Location</p>
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold">{eventData.location}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced CTA Buttons */}
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 lg:gap-6">
                <Button
                  size="lg"
                  className={`text-lg sm:text-xl px-8 sm:px-12 py-4 sm:py-6 h-12 sm:h-16 font-bold rounded-full transition-all duration-300 transform hover:scale-105 ${
                    isRegistrationAvailable
                      ? 'bg-white text-gray-800 shadow-lg hover:shadow-xl border border-gray-300 hover:bg-gray-100'
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                  disabled={!isRegistrationAvailable}
                  onClick={handleRegistrationClick}
                >
                  {isRegistrationAvailable ? (
                    <>
                      <Users className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                      Register Now
                    </>
                  ) : (
                    <>
                      <Clock className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                      Registration Coming Soon
                    </>
                  )}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-gray-300 text-gray-800 hover:bg-gray-100 bg-white text-lg sm:text-xl px-6 sm:px-10 py-4 sm:py-6 h-12 sm:h-16 font-bold rounded-full transition-all duration-300 transform hover:scale-105"
                >
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Content Section with Tabs */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="inline-flex h-auto w-full items-center justify-center rounded-xl bg-gray-100 p-1.5 text-gray-600 mb-8 sm:mb-10 lg:mb-12 border border-gray-200">
            <TabsTrigger 
              value="overview" 
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-md hover:bg-gray-50 hover:text-gray-900 flex-1"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="agenda" 
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-md hover:bg-gray-50 hover:text-gray-900 flex-1"
            >
              Program
            </TabsTrigger>
            <TabsTrigger 
              value="speakers" 
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-md hover:bg-gray-50 hover:text-gray-900 flex-1"
            >
              Speakers
            </TabsTrigger>
            <TabsTrigger 
              value="sponsors" 
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-md hover:bg-gray-50 hover:text-gray-900 flex-1"
            >
              Sponsors
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8 sm:space-y-10 lg:space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10 xl:gap-12">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6 sm:space-y-8 lg:space-y-10">
                {/* Quick Info Cards */}
                <div className="grid gap-4 sm:gap-5 lg:gap-6 sm:grid-cols-2">
                  <Card className="border-l-4 border-l-gray-800 hover:shadow-xl transition-all duration-300">
                    <CardContent className="flex items-center gap-4 sm:gap-5 p-5 sm:p-7">
                      <CalendarDays className="h-6 w-6 sm:h-8 sm:w-8 text-gray-900" />
                      <div>
                        <p className="text-xs sm:text-sm text-gray-600 font-medium">Date</p>
                        <p className="font-bold text-gray-900 text-sm sm:text-base">{eventData.date}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-gray-800 hover:shadow-xl transition-all duration-300">
                    <CardContent className="flex items-center gap-4 sm:gap-5 p-5 sm:p-7">
                      <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-gray-900" />
                      <div>
                        <p className="text-xs sm:text-sm text-gray-600 font-medium">Location</p>
                        <p className="font-bold text-gray-900 text-sm sm:text-base">{eventData.location}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-4 sm:pb-5">
                    <CardTitle className="text-xl sm:text-2xl lg:text-3xl text-gray-900 font-bold">About this Event</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 sm:p-7 lg:p-8 pt-0">
                    <p className="text-sm sm:text-base lg:text-lg text-gray-700 leading-relaxed">{eventData.description}</p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow duration-300 border-gray-200">
                  <CardHeader className="pb-4 sm:pb-4 px-4 sm:px-5 pt-4 sm:pt-5">
                    <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-gray-900 font-bold">
                      <Award className="h-4 w-4 sm:h-5 sm:w-5 text-gray-900" />
                      Latest News
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm text-gray-600 mt-1">Latest news and updates from the organizers</CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-5 pt-0">
                    <PostsManager eventId={idOrSlug!} canManage={false} organizerLogo={eventData.organizer?.logoUrl || eventData.organizer?.photo || eventData.logoUrl} />
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Sidebar */}
              <div className="space-y-5 sm:space-y-6 lg:space-y-8">
                {/* Registration Status Card */}
                <Card className="border-gray-300 bg-white shadow-md hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-4 sm:pb-5">
                    <CardTitle className="text-xl sm:text-2xl text-gray-900 font-bold">
                      Registration
                    </CardTitle>
                    <CardDescription className="text-sm sm:text-base text-gray-600 mt-2">
                      {userRegistrationStatus === 'CONFIRMED' ? (
                        'You are already registered'
                      ) : userRegistrationStatus === 'PENDING' ? (
                        'Registration pending approval'
                      ) : (
                        isRegistrationAvailable ? "Registration is now open" : "Registration form is being prepared"
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 sm:space-y-5 p-6 sm:p-7 pt-0">
                    {userRegistrationStatus === 'CONFIRMED' ? (
                      <div className="text-center py-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-green-100 border border-green-300">
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <p className="text-sm mb-2 text-green-800 font-semibold">You are already registered!</p>
                        <p className="text-xs mb-4 text-gray-600">Status: {userRegistrationStatus}</p>
                        <Badge className="bg-green-100 text-green-700">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          {userRegistrationStatus}
                        </Badge>
                      </div>
                    ) : userRegistrationStatus === 'PENDING' ? (
                      <div className="text-center py-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-yellow-100 border border-yellow-300">
                          <Clock className="w-6 h-6 text-yellow-600" />
                        </div>
                        <p className="text-sm mb-2 text-yellow-800 font-semibold">Registration pending approval</p>
                        <p className="text-xs mb-4 text-gray-600">Status: {userRegistrationStatus}</p>
                        <Badge className="bg-yellow-100 text-yellow-700">
                          <Clock className="w-3 h-3 mr-1" />
                          {userRegistrationStatus}
                        </Badge>
                      </div>
                    ) : (
                      <>
                        {isRegistrationAvailable ? (
                          <div className="text-center py-4">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-white border border-gray-300">
                              <Users className="w-6 h-6 text-gray-800" />
                            </div>
                            <p className="text-sm mb-2 text-gray-800">Registration is Live!</p>
                            <p className="text-xs mb-4 text-gray-600">Click the button below to register</p>
                            <Button
                              onClick={handleRegistrationClick}
                              className="w-full bg-white text-gray-800 border border-gray-300 hover:bg-gray-100"
                            >
                              Register Now
                            </Button>
                          </div>
                        ) : (
                          <div className="text-center py-4">
                            <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-3">
                              <Clock className="w-6 h-6 text-gray-500" />
                            </div>
                            <p className="text-sm text-gray-600 mb-2">Registrations are not ready yet</p>
                            <p className="text-xs text-gray-500">The organizer is setting up the registration form</p>
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Enrollment Dashboard - Only for Registered Users */}
                {canShowEnrollmentTabs && (
                  <Card className="shadow-md hover:shadow-xl transition-all duration-300">
                    <CardHeader className="pb-4 sm:pb-5">
                      <CardTitle className="text-xl sm:text-2xl text-gray-900 font-bold flex items-center gap-2">
                        <FileText className="w-6 h-6 text-gray-900" />
                        Enrollment Dashboard
                      </CardTitle>
                      <CardDescription className="text-sm sm:text-base text-gray-600 mt-2">
                        Access your enrollment details, workshops, and room information
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 p-6 sm:p-7 pt-0">
                      {/* Quick Access Buttons */}
                      <div className="grid gap-3">
                        <Button
                          onClick={() => setOpenPopup('enrollment')}
                          className="w-full bg-gray-900 hover:bg-gray-800 text-white py-3 text-base font-semibold"
                        >
                          <FileText className="w-5 h-5 mr-2" />
                          My Registration Details
                        </Button>
                        
                        {supportsWorkshopsAndRooming && (
                          <div className="grid grid-cols-2 gap-3">
                            <Button
                              onClick={() => setOpenPopup('workshops')}
                              variant="outline"
                              className="border-gray-300 text-gray-700 hover:bg-gray-50 py-2.5"
                            >
                              <BookOpen className="w-4 h-4 mr-2" />
                              My Workshops
                            </Button>
                            <Button
                              onClick={() => setOpenPopup('room')}
                              variant="outline"
                              className="border-gray-300 text-gray-700 hover:bg-gray-50 py-2.5"
                            >
                              <Bed className="w-4 h-4 mr-2" />
                              My Room
                            </Button>
                          </div>
                        )}
                        
                        {canShowFeedbackTab && (
                          <Button
                            onClick={() => setOpenPopup('feedback')}
                            variant="outline"
                            className="border-gray-300 text-gray-700 hover:bg-gray-50 py-2.5"
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Submit Feedback
                          </Button>
                        )}
                      </div>
                      
                    </CardContent>
                  </Card>
                )}

                {/* Popup Dialogs for Enrollment Details */}
                <Dialog open={openPopup === 'enrollment'} onOpenChange={() => setOpenPopup(null)}>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>My Registration Details</DialogTitle>
                    </DialogHeader>
                    {canShowEnrollmentTabs && (
                      <MyEnrollment 
                        eventId={idOrSlug!}
                        eventTitle={eventData.title}
                        userRegistrationStatus={userRegistrationStatus}
                        isAuthenticated={isAuthenticated}
                      />
                    )}
                  </DialogContent>
                </Dialog>

                <Dialog open={openPopup === 'workshops'} onOpenChange={() => setOpenPopup(null)}>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>My Workshops</DialogTitle>
                    </DialogHeader>
                    {canShowEnrollmentTabs && supportsWorkshopsAndRooming && (
                      <MyWorkshops 
                        eventId={idOrSlug!}
                        eventTitle={eventData.title}
                        userRegistrationStatus={userRegistrationStatus}
                        isAuthenticated={isAuthenticated}
                      />
                    )}
                  </DialogContent>
                </Dialog>

                <Dialog open={openPopup === 'room'} onOpenChange={() => setOpenPopup(null)}>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>My Room</DialogTitle>
                    </DialogHeader>
                    {canShowEnrollmentTabs && supportsWorkshopsAndRooming && (
                      <MyRoom 
                        eventId={idOrSlug!}
                        eventTitle={eventData.title}
                        userRegistrationStatus={userRegistrationStatus}
                        isAuthenticated={isAuthenticated}
                      />
                    )}
                  </DialogContent>
                </Dialog>

                <Dialog open={openPopup === 'feedback'} onOpenChange={() => setOpenPopup(null)}>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Submit Feedback</DialogTitle>
                    </DialogHeader>
                    {canShowFeedbackTab && (
                      <AttendeeFeedback 
                        eventId={idOrSlug!}
                        eventTitle={eventData.title}
                        eventDate={eventData.date}
                        userRegistrationStatus={userRegistrationStatus}
                        isAuthenticated={isAuthenticated}
                      />
                    )}
                  </DialogContent>
                </Dialog>

                {/* Organizer */}
                <Card className="shadow-md hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-4 sm:pb-5">
                    <CardTitle className="text-xl sm:text-2xl text-gray-900 font-bold">Organizer</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 sm:space-y-5 p-6 sm:p-7 pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Avatar className="w-12 h-12 sm:w-16 sm:h-16">
                          <AvatarImage src={getImageUrl(eventData.organizer?.photo || eventData.organizer?.avatar)} alt={eventData.organizer?.name} />
                          <AvatarFallback className="text-xs sm:text-sm">
                            {(eventData.organizer?.name || '')
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm sm:text-base text-gray-800">{eventData.organizer?.name}</p>
                          <p className="text-xs sm:text-sm text-gray-600">{eventData.organizer?.organization}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 h-8 sm:h-9 bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800 transition-all duration-200"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();

                          console.log('🔍 Discover More button clicked!');
                          console.log('🔍 Looking for organizer ID...');
                          console.log('Primary organizer:', eventData.organizer);
                          console.log('Organizers array:', eventData.organizers);
                          console.log('Organizer IDs array:', eventData.organizerIds);

                          // Find organizer ID from various possible sources
                          const findOrganizerId = () => {
                            // Try primary organizer first
                            if (eventData.organizer?._id) {
                              console.log('✅ Found _id in primary organizer:', eventData.organizer._id);
                              return eventData.organizer._id;
                            }
                            if (eventData.organizer?.id) {
                              console.log('✅ Found id in primary organizer:', eventData.organizer.id);
                              return eventData.organizer.id;
                            }

                            // Try from organizers array
                            if (eventData.organizers && eventData.organizers.length > 0) {
                              for (let i = 0; i < eventData.organizers.length; i++) {
                                const org = eventData.organizers[i];
                                console.log(`Checking organizer ${i}:`, org);
                                if (org._id) {
                                  console.log(`✅ Found _id in organizers array at index ${i}:`, org._id);
                                  return org._id;
                                }
                                if (org.id) {
                                  console.log(`✅ Found id in organizers array at index ${i}:`, org.id);
                                  return org.id;
                                }
                              }
                            }

                            // Try from organizerIds array if available
                            if (eventData.organizerIds && eventData.organizerIds.length > 0) {
                              for (let i = 0; i < eventData.organizerIds.length; i++) {
                                const orgId = eventData.organizerIds[i];
                                console.log(`Checking organizer ID ${i}:`, orgId);
                                if (orgId._id) {
                                  console.log(`✅ Found _id in organizerIds array at index ${i}:`, orgId._id);
                                  return orgId._id;
                                }
                                if (orgId.id) {
                                  console.log(`✅ Found id in organizerIds array at index ${i}:`, orgId.id);
                                  return orgId.id;
                                }
                              }
                            }

                            console.log('❌ No organizer ID found in any source');
                            return null;
                          };

                          const organizerId = findOrganizerId();
                          console.log('🎯 Final organizer ID:', organizerId);

                          if (organizerId) {
                            console.log('🚀 Navigating to:', `/organizer/${organizerId}`);
                            try {
                              navigate(`/organizer/${organizerId}`);
                              console.log('✅ Navigation successful');
                            } catch (navError) {
                              console.error('❌ Navigation failed:', navError);
                              alert(`Navigation failed: ${navError}`);
                            }
                          } else {
                            console.error('❌ No organizer ID found for navigation');
                            console.log('Available data:', {
                              organizer: eventData.organizer,
                              organizers: eventData.organizers,
                              organizerIds: eventData.organizerIds
                            });
                            alert('No organizer ID found. Check console for details.');
                          }
                        }}
                      >
                        Discover More
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Location Link */}
                {eventData.locationLink && (
                  <Card className="shadow-md hover:shadow-xl transition-all duration-300 border-l-4 border-l-blue-600">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xl sm:text-2xl text-gray-900 font-bold flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <MapPin className="w-5 h-5 text-blue-600" />
                        </div>
                        Event Location
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <p className="text-base font-medium text-gray-900 mb-1">📍 {eventData.location}</p>
                        <p className="text-xs text-gray-500 break-all">{eventData.locationLink}</p>
                      </div>

                      <Button
                        variant="default"
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-6 text-base font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        onClick={() => window.open(eventData.locationLink, '_blank')}
                      >
                        <ExternalLink className="w-5 h-5 mr-3" />
                        Open in Google Maps
                      </Button>

                      <p className="text-xs text-gray-500 text-center italic">
                        Click to view the exact location and get directions
                      </p>
                    </CardContent>
                  </Card>
                )}

                
              </div>
            </div>
          </TabsContent>

          <TabsContent value="agenda" className="mt-2">
            <Card className="shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-5 sm:pb-6">
                <CardTitle className="flex items-center gap-3 text-2xl sm:text-3xl text-gray-900 font-bold">
                  <Clock className="h-6 w-6 text-gray-900" />
                  Event Program
                </CardTitle>
                <CardDescription className="text-gray-600 mt-2 text-sm sm:text-base">Complete program schedule for all days</CardDescription>
              </CardHeader>
              <CardContent className="p-6 sm:p-8 pt-0">
                {eventData.programImageUrl ? (
                  <div className="space-y-4">
                    <div className="border border-border rounded-lg p-3 sm:p-4 bg-white">
                      <img
                        src={getImageUrl(eventData.programImageUrl)}
                        alt="Event Program"
                        className="w-full h-auto object-contain rounded-lg"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                      <div className="hidden text-center py-6 sm:py-8 text-muted-foreground">
                        <Clock className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4" />
                        <p className="text-sm sm:text-base">Unable to load program image</p>
                        <p className="text-xs sm:text-sm">Please check the image URL</p>
                      </div>
                    </div>
                    <div className="text-center">
                      <Button
                        variant="outline"
                        onClick={() => window.open(eventData.programImageUrl, '_blank')}
                        className="bg-white border-gray-300 text-gray-800 hover:bg-gray-100"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Full Size
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No program image available yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="speakers" className="mt-2">
            <Card className="shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-5 sm:pb-6">
                <CardTitle className="flex items-center gap-3 text-2xl sm:text-3xl text-gray-900 font-bold">
                  <Users className="h-6 w-6 text-gray-900" />
                  Event Speakers
                </CardTitle>
                <CardDescription className="text-gray-600 mt-2 text-sm sm:text-base">Meet our distinguished speakers and presenters</CardDescription>
              </CardHeader>
              <CardContent className="p-6 sm:p-8 pt-0">
                {eventData.speakers && eventData.speakers.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
                    {eventData.speakers.map((speaker, index) => (
                      <div
                        key={index}
                        className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-100"
                      >
                        <div className="aspect-square bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center relative">
                          {speaker.photo ? (
                            <img
                              src={getImageUrl(speaker.photo)}
                              alt={`${speaker.name} photo`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <div className={`${speaker.photo ? 'hidden' : ''} flex flex-col items-center justify-center text-center p-6`}>
                            <Users className="h-16 w-16 text-gray-400 mb-4" />
                            <p className="text-gray-500 text-sm">No photo available</p>
                          </div>
                          {/* Speaker Type Badge */}
                          <div className="absolute top-3 right-3">
                            {!speaker.isManual ? (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="p-4 sm:p-6">
                          <h4 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2 text-center">
                            {speaker.name}
                          </h4>
                          {speaker.title && (
                            <p className="text-gray-800 font-medium text-center mb-2 sm:mb-3 text-sm sm:text-base">
                              {speaker.title}
                            </p>
                          )}
                          {speaker.bio && (
                            <p className="text-gray-600 text-xs sm:text-sm text-center leading-relaxed">
                              {speaker.bio}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg mb-2">No speakers announced yet</p>
                    <p className="text-sm text-gray-500">Check back later for speaker announcements</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sponsors" className="mt-2">
            <Card className="shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-5 sm:pb-6">
                <CardTitle className="flex items-center gap-3 text-2xl sm:text-3xl text-gray-900 font-bold">
                  <Award className="h-6 w-6 text-gray-900" />
                  Event Sponsors
                </CardTitle>
                <CardDescription className="text-gray-600 mt-2 text-sm sm:text-base">Proudly supported by industry leaders and organizations</CardDescription>
              </CardHeader>
              <CardContent className="p-6 sm:p-8 pt-0">
                <div className="space-y-12 sm:space-y-14 lg:space-y-16">
                  {/* Diamond Sponsors */}
                  <div>
                    <h4 className="font-bold mb-6 sm:mb-8 text-gray-900 text-xl sm:text-2xl flex items-center gap-3">
                      <Award className="h-6 w-6" />
                      Diamond Sponsors
                    </h4>
                    <div className="grid gap-6 sm:gap-8 lg:gap-10 sm:grid-cols-2 lg:grid-cols-3">
                      {eventData.sponsors
                        .filter((s) => s.tier === "Diamond")
                        .map((sponsor, index) => (
                          <div
                            key={index}
                            className="flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 border-2 border-purple-500/20 rounded-xl bg-gradient-to-br from-purple-500/5 to-pink-500/5 hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            {sponsor.logoUrl ? (
                              <img
                                src={getImageUrl(sponsor.logoUrl)}
                                alt={`${sponsor.name} logo`}
                                className="h-20 sm:h-28 lg:h-36 w-auto max-w-full object-contain mb-3 sm:mb-4"
                              />
                            ) : null}
                            <span className="text-lg sm:text-xl font-semibold text-center">{sponsor.name}</span>
                            <Badge variant="secondary" className="mt-2 bg-purple-500/20 text-purple-600">
                              Diamond
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Platinum Sponsors */}
                  <div>
                    <h4 className="font-bold mb-6 sm:mb-8 text-gray-900 text-xl sm:text-2xl flex items-center gap-3">
                      <Award className="h-6 w-6" />
                      Platinum Sponsors
                    </h4>
                    <div className="grid gap-6 sm:gap-8 lg:gap-10 sm:grid-cols-2 lg:grid-cols-3">
                      {eventData.sponsors
                        .filter((s) => s.tier === "Platinum")
                        .map((sponsor, index) => (
                          <div
                            key={index}
                            className="flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 border-2 border-primary/20 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            {sponsor.logoUrl ? (
                              <img
                                src={getImageUrl(sponsor.logoUrl)}
                                alt={`${sponsor.name} logo`}
                                className="h-18 sm:h-24 lg:h-32 w-auto max-w-full object-contain mb-3 sm:mb-4"
                              />
                            ) : null}
                            <span className="text-base sm:text-lg font-semibold text-center">{sponsor.name}</span>
                            <Badge variant="secondary" className="mt-2 bg-primary/20 text-primary">
                              Platinum
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Gold Sponsors */}
                  <div>
                    <h4 className="font-bold mb-6 sm:mb-8 text-gray-900 text-xl sm:text-2xl flex items-center gap-3">
                      <Award className="h-6 w-6" />
                      Gold Sponsors
                    </h4>
                    <div className="grid gap-6 sm:gap-8 lg:gap-10 sm:grid-cols-2 lg:grid-cols-3">
                      {eventData.sponsors
                        .filter((s) => s.tier === "Gold")
                        .map((sponsor, index) => (
                          <div
                            key={index}
                            className="flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-accent/20 rounded-xl bg-gradient-to-br from-accent/5 to-primary/5 hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            {sponsor.logoUrl ? (
                              <img
                                src={getImageUrl(sponsor.logoUrl)}
                                alt={`${sponsor.name} logo`}
                                className="h-16 sm:h-20 lg:h-28 w-auto max-w-full object-contain mb-3 sm:mb-4"
                              />
                            ) : null}
                            <span className="text-sm sm:text-base font-semibold text-center">{sponsor.name}</span>
                            <Badge variant="secondary" className="mt-2 bg-accent/20 text-accent">
                              Gold
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Silver Sponsors */}
                  <div>
                    <h4 className="font-bold mb-6 sm:mb-8 text-gray-900 text-xl sm:text-2xl flex items-center gap-3">
                      <Award className="h-6 w-6" />
                      Silver Sponsors
                    </h4>
                    <div className="grid gap-6 sm:gap-8 lg:gap-10 sm:grid-cols-2 lg:grid-cols-3">
                      {eventData.sponsors
                        .filter((s) => s.tier === "Silver")
                        .map((sponsor, index) => (
                          <div
                            key={index}
                            className="flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-muted-foreground/20 rounded-xl bg-muted/30 hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            {sponsor.logoUrl ? (
                              <img
                                src={getImageUrl(sponsor.logoUrl)}
                                alt={`${sponsor.name} logo`}
                                className="h-14 sm:h-18 lg:h-24 w-auto max-w-full object-contain mb-3 sm:mb-4"
                              />
                            ) : null}
                            <span className="text-sm sm:text-base font-medium text-center">{sponsor.name}</span>
                            <Badge variant="outline" className="mt-2">
                              Silver
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Bronze Sponsors */}
                  <div>
                    <h4 className="font-bold mb-6 sm:mb-8 text-gray-900 text-xl sm:text-2xl flex items-center gap-3">
                      <Award className="h-6 w-6" />
                      Bronze Sponsors
                    </h4>
                    <div className="grid gap-6 sm:gap-8 lg:gap-10 sm:grid-cols-2 lg:grid-cols-3">
                      {eventData.sponsors
                        .filter((s) => s.tier === "Bronze")
                        .map((sponsor, index) => (
                          <div
                            key={index}
                            className="flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-muted-foreground/20 rounded-xl bg-muted/30 hover:shadow-lg transition-all duration-300 hover:scale-105"
                          >
                            {sponsor.logoUrl ? (
                              <img
                                src={getImageUrl(sponsor.logoUrl)}
                                alt={`${sponsor.name} logo`}
                                className="h-12 sm:h-16 lg:h-20 w-auto max-w-full object-contain mb-3 sm:mb-4"
                              />
                            ) : null}
                            <span className="text-sm sm:text-base font-medium text-center">{sponsor.name}</span>
                            <Badge variant="outline" className="mt-2">
                              Bronze
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Other Sponsors */}
                  {eventData.sponsors.filter((s) => !["Platinum", "Gold", "Silver", "Bronze", "Diamond"].includes(s.tier)).length > 0 && (
                    <div>
                      <h4 className="font-bold mb-6 sm:mb-8 text-gray-900 text-xl sm:text-2xl flex items-center gap-3">
                        <Award className="h-6 w-6" />
                        Other Sponsors
                      </h4>
                      <div className="grid gap-6 sm:gap-8 lg:gap-10 sm:grid-cols-2 lg:grid-cols-3">
                        {eventData.sponsors
                          .filter((s) => !["Platinum", "Gold", "Silver", "Bronze"].includes(s.tier))
                          .map((sponsor, index) => (
                            <div
                              key={index}
                              className="flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-muted-foreground/20 rounded-xl bg-muted/30 hover:shadow-lg transition-all duration-300 hover:scale-105"
                            >
                              {sponsor.logoUrl ? (
                                <img
                                  src={sponsor.logoUrl}
                                  alt={`${sponsor.name} logo`}
                                  className="h-12 sm:h-16 lg:h-20 w-auto max-w-full object-contain mb-3 sm:mb-4"
                                />
                              ) : null}
                              <span className="text-sm sm:text-base font-medium text-center">{sponsor.name}</span>
                              <Badge variant="outline" className="mt-2">
                                {sponsor.tier}
                              </Badge>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>

      {/* Social Media Footer - Full Width - White Theme */}
      {(eventData.facebookLink || eventData.websiteLink) && (
        <footer className="mt-8 sm:mt-10 bg-white border-t border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="flex items-center justify-center mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-black rounded-xl shadow-md">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-black font-bold text-lg sm:text-xl">Connect With Us</h2>
                  <p className="text-gray-500 text-xs sm:text-sm">Follow us on social media</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {eventData.facebookLink && (
                <a href={eventData.facebookLink} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 px-4 sm:px-5 py-3 transition-all duration-300 hover:shadow-lg hover:shadow-gray-200">
                  <div className="p-2 bg-black rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Facebook className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-black text-sm group-hover:text-gray-800">Facebook</p>
                    <p className="text-xs text-gray-500">Visit our page</p>
                  </div>
                </a>
              )}
              {eventData.websiteLink && (
                <a href={eventData.websiteLink} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 px-4 sm:px-5 py-3 transition-all duration-300 hover:shadow-lg hover:shadow-gray-200">
                  <div className="p-2 bg-black rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Globe className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-black text-sm group-hover:text-gray-800">Website</p>
                    <p className="text-xs text-gray-500">Visit our site</p>
                  </div>
                </a>
              )}
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
