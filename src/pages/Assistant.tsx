
import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { SendHorizontal, Bot, User, Loader2 } from 'lucide-react';
import { sendChatMessage } from '@/lib/api';
import { ChatMessage } from '@/types';
import { formatDate } from '@/lib/helpers';

export default function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hello, I'm your SkinScan Assistant. I can help with questions about skin conditions, interpreting your scan results, or using this application. What would you like to know today?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;
    
    // Add user message to chat
    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    try {
      // Get response from assistant
      const response = await sendChatMessage(userMessage.content);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      console.error('Error getting assistant response:', error);
      
      // Add error message
      setMessages(prev => [
        ...prev, 
        {
          role: 'assistant',
          content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="py-8 px-4 md:px-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Medical Assistant</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Ask questions about skin conditions, get help interpreting results, or learn about skin health
      </p>
      
      <Card className="border-0 shadow-md overflow-hidden">
        <div className="h-[60vh] overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900/60">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div 
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`flex max-w-[80%] ${
                    message.role === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div className={`flex-shrink-0 ${message.role === 'user' ? 'ml-3' : 'mr-3'}`}>
                    <Avatar className={message.role === 'assistant' ? 'bg-medical-blue' : 'bg-gray-500'}>
                      {message.role === 'assistant' ? (
                        <Bot className="h-5 w-5 text-white" />
                      ) : (
                        <User className="h-5 w-5 text-white" />
                      )}
                    </Avatar>
                  </div>
                  <div>
                    <div
                      className={`rounded-lg p-4 ${
                        message.role === 'user'
                          ? 'bg-medical-blue text-white'
                          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      <p className="text-sm md:text-base whitespace-pre-wrap">{message.content}</p>
                    </div>
                    <p className={`text-xs mt-1 ${
                      message.role === 'user' ? 'text-right' : ''
                    } text-gray-500 dark:text-gray-400`}>
                      {formatDate(message.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex">
                  <div className="flex-shrink-0 mr-3">
                    <Avatar className="bg-medical-blue">
                      <Bot className="h-5 w-5 text-white" />
                    </Avatar>
                  </div>
                  <div className="rounded-lg p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600 animate-pulse" />
                      <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600 animate-pulse animation-delay-100" />
                      <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600 animate-pulse animation-delay-200" />
                      <span className="text-sm text-gray-500 dark:text-gray-400">Thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        <CardContent className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex space-x-2">
            <Textarea
              placeholder="Ask about skin conditions, results, or how to use the app..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              className="min-h-[80px] resize-none"
              disabled={isLoading}
            />
            <Button 
              onClick={handleSendMessage} 
              size="icon" 
              className="h-auto"
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <SendHorizontal className="h-5 w-5" />
              )}
            </Button>
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            This assistant is focused on skin-related questions and app usage. 
            For clinic locations, please visit the Clinics section.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
