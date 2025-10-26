'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { MessageCircle, Send, X, RotateCcw } from 'lucide-react'

const CHAT_AGENT_ID = '68fe15c8a39d463331e03bfc'
const FAQ_AGENT_ID = '68fe15d2a39d463331e03bfd'

const FAQ_CATEGORIES = [
  { label: 'Menu', value: 'menu' },
  { label: 'Hours', value: 'hours' },
  { label: 'Address', value: 'address' },
  { label: 'Contact', value: 'contact' },
  { label: 'Promotions', value: 'promotions' }
]

type Message = {
  id: string
  type: 'user' | 'agent'
  text: string
  suggested_actions?: Array<{ label: string; action: string }>
  data_items?: Array<{ name: string; description?: string; price?: string }>
}

export default function BurgerShopChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function handleSendMessage(text: string) {
    if (!text.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text
    }
    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setLoading(true)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          agent_id: CHAT_AGENT_ID
        })
      })

      const data = await res.json()

      if (data.success) {
        let responseText = ''
        let actions: Array<{ label: string; action: string }> = []
        let items: Array<{ name: string; description?: string; price?: string }> = []

        if (data.raw_response && typeof data.raw_response === 'string') {
          responseText = data.raw_response
        } else if (Array.isArray(data.response)) {
          items = data.response
          responseText = 'Here are the items:'
        } else if (data.response && typeof data.response === 'object') {
          if (data.response.success === false && data.raw_response) {
            responseText = data.raw_response
          } else {
            responseText = data.response.response ?? data.raw_response ?? 'No response available'
            actions = data.response.suggested_actions ?? []
            items = data.response.data_items ?? []
          }
        } else if (typeof data.response === 'string') {
          responseText = data.response
        }

        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          text: responseText,
          suggested_actions: actions,
          data_items: items
        }
        setMessages(prev => [...prev, agentMessage])
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          text: 'Sorry, I could not process your request. Please try again.'
        }])
      }
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        text: 'An error occurred. Please try again later.'
      }])
    } finally {
      setLoading(false)
    }
  }

  async function handleFAQClick(category: string, label: string) {
    if (loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: label
    }
    setMessages(prev => [...prev, userMessage])
    setLoading(true)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Show me ${category}`,
          agent_id: FAQ_AGENT_ID
        })
      })

      const data = await res.json()

      if (data.success) {
        let responseText = ''
        let actions: Array<{ label: string; action: string }> = []
        let items: Array<{ name: string; description?: string; price?: string }> = []

        if (data.raw_response && typeof data.raw_response === 'string') {
          responseText = data.raw_response
        } else if (Array.isArray(data.response)) {
          items = data.response
          responseText = 'Here are the items:'
        } else if (data.response && typeof data.response === 'object') {
          if (data.response.success === false && data.raw_response) {
            responseText = data.raw_response
          } else {
            responseText = data.response.response ?? data.raw_response ?? 'No response available'
            actions = data.response.suggested_actions ?? []
            items = data.response.data_items ?? []
          }
        } else if (typeof data.response === 'string') {
          responseText = data.response
        }

        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          text: responseText,
          suggested_actions: actions,
          data_items: items
        }
        setMessages(prev => [...prev, agentMessage])
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          text: 'Sorry, I could not retrieve that information.'
        }])
      }
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        text: 'An error occurred. Please try again later.'
      }])
    } finally {
      setLoading(false)
    }
  }

  function handleActionClick(action: string) {
    if (action === 'order_online') {
      window.open('https://order.burgershopcausa.com', '_blank')
    } else if (action === 'show_map') {
      window.open('https://maps.google.com/?q=BurgerShopCA', '_blank')
    }
  }

  function handleClearChat() {
    setMessages([])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    handleSendMessage(inputText)
  }

  return (
    <>
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">BurgerShopCA</h1>
          <p className="text-gray-700 text-lg mb-6">
            Welcome to BurgerShopCA! Use our chat assistant to learn about our menu, hours, location, and more.
          </p>
          <Card className="bg-gray-50">
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">How can we help you today?</h2>
              <p className="text-gray-700">
                Click the red chat button in the bottom-right corner to get started!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg"
        style={{ backgroundColor: '#D32F2F' }}
        aria-label="Open chat"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
          <SheetHeader className="p-4" style={{ backgroundColor: '#D32F2F' }}>
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-white text-lg">BurgerShopCA Chat</SheetTitle>
                <SheetDescription className="text-white/90 text-sm">
                  Ask us anything or select a topic below
                </SheetDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClearChat}
                className="text-white hover:bg-white/20"
                aria-label="Clear chat"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="p-4 bg-gray-50 border-b">
              <p className="text-sm text-gray-700 mb-3 font-medium">Quick Topics:</p>
              <div className="flex flex-wrap gap-2">
                {FAQ_CATEGORIES.map(cat => (
                  <Button
                    key={cat.value}
                    onClick={() => handleFAQClick(cat.value, cat.label)}
                    disabled={loading}
                    variant="outline"
                    size="sm"
                    className="text-sm"
                    style={{ borderColor: '#D32F2F', color: '#D32F2F' }}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>
            </div>

            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 text-sm py-8">
                    No messages yet. Start a conversation!
                  </div>
                )}
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.type === 'user'
                          ? 'text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                      style={msg.type === 'user' ? { backgroundColor: '#D32F2F' } : {}}
                    >
                      <p className="text-base whitespace-pre-wrap" style={{ fontFamily: 'Roboto, sans-serif' }}>
                        {msg.text}
                      </p>

                      {msg.data_items && msg.data_items.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {msg.data_items.map((item, idx) => (
                            <div key={idx} className="text-sm">
                              <p className="font-semibold text-gray-900">{item.name}</p>
                              {item.description && (
                                <p className="text-gray-700">{item.description}</p>
                              )}
                              {item.price && (
                                <p className="font-medium" style={{ color: '#D32F2F' }}>{item.price}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.suggested_actions && msg.suggested_actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {msg.suggested_actions.map((action, idx) => (
                            <Button
                              key={idx}
                              onClick={() => handleActionClick(action.action)}
                              size="sm"
                              className="text-sm text-gray-900"
                              style={{ backgroundColor: '#FFC107' }}
                            >
                              {action.label}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 rounded-2xl px-4 py-3 max-w-[80%]">
                      <p className="text-gray-700 text-sm">Typing...</p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <Separator />

            <form onSubmit={handleSubmit} className="p-4 bg-white">
              <div className="flex gap-2">
                <Input
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder="Type your message..."
                  disabled={loading}
                  className="flex-1 text-base text-gray-900"
                  style={{ minHeight: '44px', fontFamily: 'Roboto, sans-serif' }}
                  aria-label="Chat message input"
                />
                <Button
                  type="submit"
                  disabled={loading || !inputText.trim()}
                  size="icon"
                  style={{ backgroundColor: '#D32F2F', minWidth: '44px', minHeight: '44px' }}
                  aria-label="Send message"
                >
                  <Send className="h-5 w-5 text-white" />
                </Button>
              </div>
            </form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
