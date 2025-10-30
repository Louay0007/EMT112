import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, MapPin, Users, Edit3, Save, X, FileText, Link as LinkIcon, Mail } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

// Mock event data - in real app this would come from API
const eventDetails = {
  1: {
    id: 1,
    title: "AI in Healthcare: Future Perspectives",
    conference: "IEEE Healthcare Innovation Summit",
    date: "2024-12-15",
    time: "14:30 - 15:15",
    location: "San Francisco Convention Center",
    type: "Keynote",
    audience: 450,
    status: "confirmed",
    description: "Exploring the transformative impact of artificial intelligence on modern healthcare systems.",
    fullDescription: "This keynote presentation will explore the revolutionary impact of artificial intelligence on healthcare delivery, focusing on diagnostic accuracy, personalized treatment plans, and patient outcome improvements. We'll discuss current implementations, future possibilities, and the ethical considerations that must guide this transformation.",
    organizerName: "Dr. Jennifer Martinez",
    organizerEmail: "j.martinez@ieeehealthcare.org",
    organizerPhone: "+1 (555) 123-4567",
    eventWebsite: "https://ieeehealthcare.org/summit2024",
    requirements: "45-minute presentation with Q&A session, wireless microphone, large projection screen",
    travelInfo: "Flight and hotel accommodation provided by the conference organizers",
    notes: "",
    materials: [
      { name: "Presentation Slides", status: "draft" },
      { name: "Speaker Bio", status: "completed" },
      { name: "High-res Photo", status: "completed" }
    ]
  }
  // Add more events as needed
};

const statusColors = {
  confirmed: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  cancelled: "bg-red-100 text-red-800 border-red-200"
};

const typeColors = {
  "Keynote": "bg-primary/10 text-primary border-primary/20",
  "Workshop": "bg-blue-100 text-blue-800 border-blue-200",
  "Technical Talk": "bg-purple-100 text-purple-800 border-purple-200",
  "Panel Discussion": "bg-orange-100 text-orange-800 border-orange-200"
};

export default function SpeakerEventDetail() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedNotes, setEditedNotes] = useState("");

  const event = eventDetails[Number(eventId) as keyof typeof eventDetails];

  if (!event) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Event Not Found</h1>
          <Button onClick={() => navigate("/speaker/agenda")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Agenda
          </Button>
        </div>
      </div>
    );
  }

  const handleSaveNotes = () => {
    setIsEditing(false);
    toast({
      title: "Notes saved",
      description: "Your speaker notes have been updated.",
      duration: 3000,
    });
  };

  const handleCancelEdit = () => {
    setEditedNotes(event.notes);
    setIsEditing(false);
  };

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/speaker/agenda")}
            className="hover:bg-primary/10"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Agenda
          </Button>
          <div>
            <h1 className="text-3xl font-bold ieee-gradient-text">{event.title}</h1>
            <p className="text-muted-foreground font-medium">{event.conference}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Badge className={statusColors[event.status as keyof typeof statusColors]}>
            {event.status}
          </Badge>
          <Badge variant="outline" className={typeColors[event.type as keyof typeof typeColors]}>
            {event.type}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Event Details */}
          <Card className="shadow-card gradient-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Event Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Date</p>
                    <p className="text-muted-foreground">
                      {new Date(event.date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Time</p>
                    <p className="text-muted-foreground">{event.time}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-muted-foreground">{event.location}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Expected Audience</p>
                    <p className="text-muted-foreground">{event.audience} attendees</p>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-semibold mb-3">Event Description</h4>
                <p className="text-muted-foreground leading-relaxed">{event.fullDescription}</p>
              </div>
              
              <div>
                <h4 className="font-semibold mb-3">Requirements & Setup</h4>
                <p className="text-muted-foreground">{event.requirements}</p>
              </div>
              
              <div>
                <h4 className="font-semibold mb-3">Travel Information</h4>
                <p className="text-muted-foreground">{event.travelInfo}</p>
              </div>
            </CardContent>
          </Card>

          {/* Speaker Notes */}
          <Card className="shadow-card gradient-card border-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Speaker Notes
                </CardTitle>
                {!isEditing ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditedNotes(event.notes);
                      setIsEditing(true);
                    }}
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit Notes
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleSaveNotes}>
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                  </div>
                )}
              </div>
              <CardDescription>
                Add your personal notes, talking points, and reminders for this event
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea
                  value={editedNotes}
                  onChange={(e) => setEditedNotes(e.target.value)}
                  placeholder="Add your speaker notes, key points, reminders, etc..."
                  className="min-h-32"
                />
              ) : (
                <div className="min-h-32 p-4 bg-white/50 rounded-lg">
                  {event.notes ? (
                    <p className="text-muted-foreground whitespace-pre-wrap">{event.notes}</p>
                  ) : (
                    <p className="text-muted-foreground italic">No notes added yet. Click "Edit Notes" to add your thoughts and reminders.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Organizer Contact */}
          <Card className="shadow-card gradient-card border-0">
            <CardHeader>
              <CardTitle className="text-lg">Organizer Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Primary Contact</Label>
                <p className="font-medium">{event.organizerName}</p>
              </div>
              
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  {event.organizerEmail}
                </Button>
                
                <Button variant="outline" className="w-full justify-start">
                  <LinkIcon className="h-4 w-4 mr-2" />
                  Event Website
                </Button>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Phone</Label>
                <p className="text-muted-foreground">{event.organizerPhone}</p>
              </div>
            </CardContent>
          </Card>

          {/* Materials Checklist */}
          <Card className="shadow-card gradient-card border-0">
            <CardHeader>
              <CardTitle className="text-lg">Preparation Materials</CardTitle>
              <CardDescription>Track your presentation preparation progress</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {event.materials.map((material, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white/50 rounded-lg">
                  <span className="font-medium">{material.name}</span>
                  <Badge 
                    variant={material.status === 'completed' ? 'default' : 'secondary'}
                    className={material.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                  >
                    {material.status}
                  </Badge>
                </div>
              ))}
              
              <Button variant="outline" className="w-full mt-4">
                <FileText className="h-4 w-4 mr-2" />
                Upload Materials
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-card gradient-card border-0">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full bg-primary hover:bg-primary-deep">
                Edit Event Details
              </Button>
              <Button variant="outline" className="w-full border-primary/20">
                Download Event Info
              </Button>
              <Button variant="outline" className="w-full border-primary/20">
                Add to External Calendar
              </Button>
              <Button variant="outline" className="w-full border-destructive/20 text-destructive hover:bg-destructive/5">
                Cancel Event
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </div>
  );
}