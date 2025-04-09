
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, BarChart2, MessageSquare, MapPin, LayoutDashboard } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('patients');
  
  const features = [
    {
      icon: <Upload className="h-10 w-10 text-medical-blue" />,
      title: 'Upload & Analyze',
      description: 'Upload images of skin lesions and receive AI-powered analysis and detection',
      link: '/upload'
    },
    {
      icon: <LayoutDashboard className="h-10 w-10 text-medical-blue" />,
      title: 'Dashboard',
      description: 'Track your history of skin analyses and monitor changes over time',
      link: '/dashboard'
    },
    {
      icon: <BarChart2 className="h-10 w-10 text-medical-blue" />,
      title: 'Analytics',
      description: 'View detailed statistics and trends in your skin health data',
      link: '/analytics'
    },
    {
      icon: <MessageSquare className="h-10 w-10 text-medical-blue" />,
      title: 'Medical Assistant',
      description: 'Get answers to your skin health questions from our AI assistant',
      link: '/assistant'
    },
    {
      icon: <MapPin className="h-10 w-10 text-medical-blue" />,
      title: 'Find Clinics',
      description: 'Locate dermatology specialists and clinics in your area',
      link: '/clinics'
    }
  ];

  return (
    <main>
      <section className="py-16 px-4 bg-gradient-to-r from-medical-blue to-blue-500 text-white">
        <div className="medical-container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                AI-Powered Skin Lesion Detection & Analysis
              </h1>
              <p className="text-xl opacity-90 max-w-xl">
                Early detection saves lives. Use our advanced AI technology to analyze skin lesions and identify potential skin cancers with medical-grade precision.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild className="bg-white text-medical-blue hover:bg-gray-100">
                  <Link to="/upload">Analyze Skin Lesion</Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="bg-transparent border-white text-white hover:bg-white/10">
                  <Link to="/assistant">Ask Medical Assistant</Link>
                </Button>
              </div>
            </div>
            <div className="flex justify-center animate-slide-up">
              <div className="relative">
                <div className="w-72 h-72 md:w-96 md:h-96 bg-white rounded-full opacity-20 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                <img 
                  src="https://images.unsplash.com/photo-1659461184195-b7e100892eec?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                  alt="AI Skin Analysis" 
                  className="w-64 h-64 md:w-80 md:h-80 object-cover rounded-full relative z-10 border-4 border-white/50 shadow-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="py-16 px-4 bg-white dark:bg-gray-900">
        <div className="medical-container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Comprehensive Skin Health Platform
            </h2>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              SkinScan combines cutting-edge AI technology with medical expertise to provide a complete skin health management solution.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-full">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {feature.description}
                  </p>
                  <Button variant="outline" asChild className="mt-auto">
                    <Link to={feature.link}>Explore</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-800/50">
        <div className="medical-container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Who Can Benefit
            </h2>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              SkinScan is designed to support multiple user groups in their skin health journey.
            </p>
          </div>
          
          <Tabs 
            value={activeTab} 
            onValueChange={setActiveTab}
            className="w-full max-w-4xl mx-auto"
          >
            <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto mb-8">
              <TabsTrigger value="patients">Patients</TabsTrigger>
              <TabsTrigger value="dermatologists">Dermatologists</TabsTrigger>
              <TabsTrigger value="researchers">Researchers</TabsTrigger>
            </TabsList>
            
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 md:p-8">
              <TabsContent value="patients" className="animate-fade-in">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Early Detection for Patients
                    </h3>
                    <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Monitor skin changes over time with secure history tracking</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Receive AI-powered analysis to identify potential concerns</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Connect with dermatologists for professional follow-up</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Learn about skin health through our AI assistant</span>
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-lg">
                    <img 
                      src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                      alt="Patient using mobile app" 
                      className="w-full h-64 object-cover"
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="dermatologists" className="animate-fade-in">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Enhanced Practice for Dermatologists
                    </h3>
                    <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Pre-screening tool to prioritize high-risk patients</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>AI assistant for second opinion on difficult cases</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Visualization tools like Grad-CAM for explainable AI</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Integration with clinic management systems</span>
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-lg">
                    <img 
                      src="https://images.unsplash.com/photo-1582719471384-894fbb16e074?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                      alt="Dermatologist analyzing skin" 
                      className="w-full h-64 object-cover"
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="researchers" className="animate-fade-in">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Advanced Tools for Researchers
                    </h3>
                    <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Access to anonymized datasets for skin condition research</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>API integration for machine learning model improvements</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Detailed analytics on prediction accuracy and patterns</span>
                      </li>
                      <li className="flex items-start">
                        <svg className="h-6 w-6 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Collaboration tools for multi-institution studies</span>
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-lg">
                    <img 
                      src="https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                      alt="Researchers analyzing data" 
                      className="w-full h-64 object-cover"
                    />
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </section>
      
      <section className="py-16 px-4 bg-white dark:bg-gray-900">
        <div className="medical-container">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Our Technology
              </h2>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800/70 rounded-xl p-6 md:p-8 shadow-md">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                    EfficientNet + HAM10000 Dataset
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">
                    Our AI model is built on the EfficientNet architecture, trained on the HAM10000 dataset containing over 10,000 dermatoscopic images across 7 different skin lesion types.
                  </p>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2">
                    Skin Conditions Detected:
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-red-500 mr-2"></div>
                      <span>Melanoma</span>
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-blue-500 mr-2"></div>
                      <span>Melanocytic Nevus</span>
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
                      <span>Basal Cell Carcinoma</span>
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-yellow-500 mr-2"></div>
                      <span>Actinic Keratosis</span>
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-purple-500 mr-2"></div>
                      <span>Benign Keratosis</span>
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 mr-2"></div>
                      <span>Dermatofibroma</span>
                    </li>
                    <li className="flex items-center text-gray-700 dark:text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-pink-500 mr-2"></div>
                      <span>Vascular Lesion</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <img 
                    src="https://images.unsplash.com/photo-1618155233320-3aaf5df32aa1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                    alt="AI Model Visualization" 
                    className="rounded-lg shadow-lg"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 text-center">
                    Visualization of our deep learning model architecture
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="py-12 px-4 bg-medical-blue text-white">
        <div className="medical-container">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Start Your Skin Health Journey Today</h2>
              <p className="opacity-90 text-lg mb-6">
                Early detection is key in treating skin conditions. Upload your first image now for an instant AI-powered analysis.
              </p>
              <Button size="lg" asChild className="bg-white text-medical-blue hover:bg-gray-100">
                <Link to="/upload">Get Started</Link>
              </Button>
            </div>
            <div className="flex justify-end">
              <div className="bg-white/20 backdrop-blur-sm p-6 rounded-lg max-w-md">
                <p className="italic mb-4">
                  "This tool has transformed how I monitor changes in my skin. The AI detection caught an irregular mole that I might have otherwise ignored."
                </p>
                <p className="font-semibold">— Sarah T., Patient</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
