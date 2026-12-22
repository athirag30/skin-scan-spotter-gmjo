
import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import {
  SendHorizontal,
  Bot,
  User,
  Loader2,
  Trash2
} from 'lucide-react';
import { sendChatMessage } from '@/lib/api';
import { ChatMessage } from '@/types';
import { formatDate } from '@/lib/helpers';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const createWelcomeMessage = (): ChatMessage => ({
  role: 'assistant',
  content:
    "Hello! I'm your SkinScan Medical Assistant. I can help you understand skin conditions, skincare, skin cancer, your scan results, and how to use the SkinScan application. What would you like to know today?",
  timestamp: new Date().toISOString()
});

export default function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    createWelcomeMessage()
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString()
    };

    // Send previous conversation to Gemini.
    // Exclude the initial welcome message.
    const conversationHistory = messages.slice(1).slice(-12);

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendChatMessage(
        userMessage.content,
        conversationHistory
      );

      setMessages(prev => [...prev, response]);

    } catch (error) {
      console.error('Error getting assistant response:', error);

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content:
            "I'm having trouble connecting to the Medical Assistant right now. Please try again in a moment.",
          timestamp: new Date().toISOString()
        }
      ]);

    } finally {
      setIsLoading(false);
    }
  };

  // Start a new conversation
  const handleClearChat = () => {
    if (isLoading) return;

    setMessages([createWelcomeMessage()]);
    setInput('');
  };

  // Automatically scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages, isLoading]);

  // Enter to send, Shift + Enter for new line
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col w-full h-[calc(100dvh-80px)] px-4 md:px-8 pt-4 overflow-hidden">

      <div className="flex items-center justify-between mb-2 gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Medical Assistant
        </h1>

        <Button
          variant="outline"
          size="sm"
          onClick={handleClearChat}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Clear Chat
        </Button>
      </div>

      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Ask questions about skin conditions, get help interpreting
        results, or learn about skin health.
      </p>

      <Card className="flex flex-col flex-1 min-h-0 w-full border-0 shadow-none rounded-none bg-transparent overflow-hidden">

        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 py-6 bg-transparent">

          <div className="space-y-4">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >

                <div
                  className={`flex max-w-[90%] md:max-w-[85%] ${
                    message.role === 'user'
                      ? 'flex-row-reverse'
                      : ''
                  }`}
                >

                  <div
                    className={`flex-shrink-0 ${
                      message.role === 'user'
                        ? 'ml-3'
                        : 'mr-3'
                    }`}
                  >

                    <Avatar
                      className={`flex items-center justify-center ${
                        message.role === 'assistant'
                          ? 'bg-medical-blue'
                          : 'bg-gray-500'
                      }`}
                    >
                      {message.role === 'assistant' ? (
                        <Bot className="h-5 w-5 text-white" />
                      ) : (
                        <User className="h-5 w-5 text-white" />
                      )}
                    </Avatar>

                  </div>

                  <div className="min-w-0">

                    <div
                      className={`rounded-lg p-4 break-words ${
                        message.role === 'user'
                          ? 'bg-medical-blue text-white'
                          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                      }`}
                    >

                      {message.role === 'assistant' ? (

                        <div className="text-sm md:text-base leading-relaxed text-gray-800 dark:text-gray-100">

                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            skipHtml
                            components={{
                              h1: ({ children }) => (
                                <h1 className="text-xl font-bold mt-4 mb-2">
                                  {children}
                                </h1>
                              ),

                              h2: ({ children }) => (
                                <h2 className="text-lg font-bold mt-4 mb-2">
                                  {children}
                                </h2>
                              ),

                              h3: ({ children }) => (
                                <h3 className="text-base font-semibold mt-3 mb-2">
                                  {children}
                                </h3>
                              ),

                              p: ({ children }) => (
                                <p className="mb-3 last:mb-0">
                                  {children}
                                </p>
                              ),

                              ul: ({ children }) => (
                                <ul className="list-disc pl-5 mb-3 space-y-1">
                                  {children}
                                </ul>
                              ),

                              ol: ({ children }) => (
                                <ol className="list-decimal pl-5 mb-3 space-y-1">
                                  {children}
                                </ol>
                              ),

                              strong: ({ children }) => (
                                <strong className="font-semibold">
                                  {children}
                                </strong>
                              ),

                              blockquote: ({ children }) => (
                                <blockquote className="border-l-4 border-blue-400 pl-3 my-3 italic">
                                  {children}
                                </blockquote>
                              ),

                              table: ({ children }) => (
                                <div className="overflow-x-auto my-3">
                                  <table className="w-full border-collapse text-sm">
                                    {children}
                                  </table>
                                </div>
                              ),

                              th: ({ children }) => (
                                <th className="border border-gray-300 dark:border-gray-600 p-2 bg-gray-100 dark:bg-gray-700 text-left">
                                  {children}
                                </th>
                              ),

                              td: ({ children }) => (
                                <td className="border border-gray-300 dark:border-gray-600 p-2">
                                  {children}
                                </td>
                              ),

                              img: () => null,

                              a: ({ children }) => (
                                <span>{children}</span>
                              )
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>

                        </div>

                      ) : (

                        <p className="text-sm md:text-base whitespace-pre-wrap">
                          {message.content}
                        </p>

                      )}

                    </div>

                    <p
                      className={`text-xs mt-1 ${
                        message.role === 'user'
                          ? 'text-right'
                          : ''
                      } text-gray-500 dark:text-gray-400`}
                    >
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
                    <Avatar className="bg-medical-blue flex items-center justify-center">
                      <Bot className="h-5 w-5 text-white" />
                    </Avatar>
                  </div>

                  <div className="rounded-lg p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">

                    <div className="flex items-center space-x-2">

                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse" />

                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse animation-delay-100" />

                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse animation-delay-200" />

                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Thinking...
                      </span>

                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />

          </div>
        </div>

        <CardContent className="shrink-0 w-full px-4 md:px-8 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">

          <div className="flex space-x-2">

            <Textarea
              placeholder="Ask about skin conditions, skincare, scan results, or how to use the app..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              className="min-h-[60px] max-h-[150px] resize-none rounded-2xl px-4 py-3 text-base"
              disabled={isLoading}
              maxLength={4000}
            />

            <Button
              onClick={handleSendMessage}
              size="icon"
              className="h-auto"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <SendHorizontal className="h-5 w-5" />
              )}
            </Button>

          </div>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Powered by Google Gemini AI. This assistant provides
            educational information and does not replace professional
            medical advice or diagnosis.
          </p>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Messages are processed by Google Gemini.
            Please avoid sharing personal or identifying medical information.
          </p>

        </CardContent>
      </Card>
    </div>
  );
}
