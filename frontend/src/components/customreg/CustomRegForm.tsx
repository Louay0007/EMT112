import React, { useState } from 'react';
import { OrganizerRegistrationForm } from './OrganizerRegistrationForm';
import { SpeakerRegistrationForm } from './SpeakerRegistrationForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Users, Mic } from 'lucide-react';

export function CustomRegForm() {
  const [activeTab, setActiveTab] = useState('organizer');

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#00629B] via-[#004c7a] to-[#003a5d] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl relative z-10"
      >
        {/* IEEE Logo/Header Section */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
              IEEE Registration
            </h1>
            <p className="text-blue-100 text-lg">Join our community of innovators and leaders</p>
          </motion.div>
        </div>

        <Card className="border-0 shadow-2xl bg-white backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200 pb-6">
            <CardTitle className="text-2xl md:text-3xl font-bold text-gray-900 text-center">
              Create Your Account
            </CardTitle>
            <p className="text-gray-600 text-center mt-2">Choose your role to get started</p>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-gray-100 rounded-xl p-1.5 mb-8">
                <TabsTrigger 
                  value="organizer" 
                  className="data-[state=active]:bg-[#00629B] data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 rounded-lg py-3 font-semibold flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Event</span> Organizer
                </TabsTrigger>
                <TabsTrigger 
                  value="speaker" 
                  className="data-[state=active]:bg-[#00629B] data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 rounded-lg py-3 font-semibold flex items-center justify-center gap-2"
                >
                  <Mic className="w-4 h-4" />
                  Speaker
                </TabsTrigger>
              </TabsList>
              <TabsContent value="organizer" className="mt-0">
                <OrganizerRegistrationForm />
              </TabsContent>
              <TabsContent value="speaker" className="mt-0">
                <SpeakerRegistrationForm />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Footer Text */}
        <p className="text-center text-blue-100 mt-6 text-sm">
          Already have an account?{' '}
          <a href="/login" className="text-white font-semibold hover:underline">
            Sign in here
          </a>
        </p>
      </motion.div>
    </div>
  );
}