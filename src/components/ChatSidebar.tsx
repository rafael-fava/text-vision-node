import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, MessageSquare, Plus, FileImage, File, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatItem {
  id: string;
  title: string;
  date: string;
  type: 'pdf' | 'image' | 'text';
}

interface ChatSidebarProps {
  onNewChat: () => void;
  chatHistory: ChatItem[];
  selectedChatId?: string;
  onSelectChat: (id: string) => void;
}

export const ChatSidebar = ({ onNewChat, chatHistory, selectedChatId, onSelectChat }: ChatSidebarProps) => {
  const getFileIcon = (type: 'pdf' | 'image' | 'text') => {
    switch (type) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'image':
        return <FileImage className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const groupedChats = React.useMemo(() => {
    const today: ChatItem[] = [];
    const yesterday: ChatItem[] = [];
    const older: ChatItem[] = [];

    const now = new Date();
    const todayStr = now.toDateString();
    const yesterday_date = new Date(now.getTime() - 24 * 60 * 60 * 1000).toDateString();

    chatHistory.forEach(chat => {
      const chatDate = new Date(chat.date).toDateString();
      if (chatDate === todayStr) {
        today.push(chat);
      } else if (chatDate === yesterday_date) {
        yesterday.push(chat);
      } else {
        older.push(chat);
      }
    });

    return { today, yesterday, older };
  }, [chatHistory]);

  const ChatSection = ({ title, chats }: { title: string; chats: ChatItem[] }) => {
    if (chats.length === 0) return null;

    return (
      <div className="mb-4">
        <h3 className="text-xs font-medium text-muted-foreground mb-2 px-3 uppercase tracking-wider">
          {title}
        </h3>
        <div className="space-y-1">
          {chats.map((chat) => (
            <Button
              key={chat.id}
              variant="ghost"
              size="sm"
              onClick={() => onSelectChat(chat.id)}
              className={cn(
                "w-full justify-start px-3 py-2 h-auto text-left hover:bg-sidebar-accent",
                selectedChatId === chat.id && "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
            >
              <div className="flex items-start gap-2 w-full">
                <div className="flex-shrink-0 mt-0.5 text-muted-foreground">
                  {getFileIcon(chat.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{chat.title}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(chat.date).toLocaleTimeString('pt-BR', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card className="w-80 h-full bg-gradient-sidebar border-sidebar-border rounded-none border-l-0 border-t-0 border-b-0">
      <div className="p-4 border-b border-sidebar-border">
        <Button 
          onClick={onNewChat}
          className="w-full justify-start gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Nova Conversa
        </Button>
      </div>
      
      <ScrollArea className="flex-1 h-[calc(100vh-80px)]">
        <div className="p-4 space-y-4">
          <ChatSection title="Hoje" chats={groupedChats.today} />
          <ChatSection title="Ontem" chats={groupedChats.yesterday} />
          <ChatSection title="Anteriores" chats={groupedChats.older} />
          
          {chatHistory.length === 0 && (
            <div className="text-center py-8">
              <File className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Nenhuma conversa ainda
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Comece fazendo upload de um arquivo
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </Card>
  );
};