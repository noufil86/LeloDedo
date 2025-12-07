import { motion } from "framer-motion";
import { Bell, Check, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNotifications } from "@/hooks/useNotifications";
import { useState } from "react";

export default function Notifications() {
  const navigate = useNavigate();
  const { 
    notifications, 
    unreadCount, 
    markAsRead,
    markAllAsRead,
    deleteNotification,
    isLoading,
    isDeleting,
    isMarkingAsRead
  } = useNotifications();
  
  const [filter, setFilter] = useState<string>("all");

  const filteredNotifications = filter === "all" 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case "borrow_request": return "📦";
      case "borrow_accepted": return "✅";
      case "borrow_declined": return "❌";
      case "message_received": return "💬";
      case "item_returned": return "🔄";
      case "borrow_returned": return "🔄";
      case "rating_received": return "⭐";
      case "admin_alert": return "🛡️";
      case "request": return "📦";
      case "approval": return "✅";
      case "message": return "💬";
      case "return": return "🔄";
      case "admin": return "🛡️";
      default: return "🔔";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "borrow_request": return "text-primary";
      case "borrow_accepted": return "text-green-500";
      case "borrow_declined": return "text-red-500";
      case "message_received": return "text-accent";
      case "item_returned": return "text-yellow-500";
      case "borrow_returned": return "text-yellow-500";
      case "rating_received": return "text-yellow-500";
      case "admin_alert": return "text-red-500";
      case "request": return "text-primary";
      case "approval": return "text-green-500";
      case "message": return "text-accent";
      case "return": return "text-yellow-500";
      case "admin": return "text-red-500";
      default: return "text-foreground";
    }
  };

  const handleMarkAsRead = (notificationId: number | string | undefined) => {
    if (notificationId) {
      markAsRead(notificationId as number);
    }
  };

  const handleDelete = (notificationId: number | string | undefined) => {
    if (notificationId) {
      deleteNotification(notificationId as number);
    }
  };

  const handleNotificationClick = (notif: any) => {
    // Mark as read if unread
    if (!notif.read) {
      handleMarkAsRead(notif.notification_id || notif.id);
    }
    
    // Only navigate to messages for rental/messaging related notifications
    const navigableTypes = [
      'borrow_request',
      'borrow_accepted',
      'borrow_declined',
      'borrow_returned',
      'borrow_completed',
      'item_returned',
      'message_received',
    ];
    
    if (navigableTypes.includes(notif.type)) {
      navigate("/messages");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
                Notifications
              </h1>
              <p className="text-muted-foreground">
                {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="flex gap-2">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-40 bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="borrow_request">Borrow Requests</SelectItem>
                  <SelectItem value="borrow_accepted">Accepted</SelectItem>
                  <SelectItem value="borrow_declined">Declined</SelectItem>
                  <SelectItem value="message_received">Messages</SelectItem>
                  <SelectItem value="item_returned">Returns</SelectItem>
                  <SelectItem value="rating_received">Ratings</SelectItem>
                  <SelectItem value="admin_alert">Admin</SelectItem>
                </SelectContent>
              </Select>
              {unreadCount > 0 && (
                <Button onClick={() => markAllAsRead()} variant="outline" disabled={isMarkingAsRead}>
                  <Check className="h-4 w-4 mr-2" />
                  Mark All Read
                </Button>
              )}
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="glass-effect rounded-2xl p-12 text-center border border-border">
              <div className="inline-block">
                <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
              </div>
              <p className="text-muted-foreground mt-4">Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="glass-effect rounded-2xl p-12 text-center border border-border">
              <Bell className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No notifications to show</p>
              {filter !== "all" && (
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => setFilter("all")}
                >
                  Show All Notifications
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notif, index) => (
                <motion.div
                  key={notif.notification_id || notif.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleNotificationClick(notif)}
                  className={`glass-effect rounded-2xl p-5 border transition-all cursor-pointer ${
                    notif.read ? "border-border" : "border-primary/50 glow-effect"
                  } group hover:border-primary/70 hover:bg-secondary/50`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`text-3xl ${getTypeColor(notif.type)}`}>
                      {getIcon(notif.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-1">
                        <div>
                          <h3 className="font-display font-semibold text-foreground">{notif.title}</h3>
                          {!notif.read && (
                            <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded mt-1 inline-block">
                              Unread
                            </span>
                          )}
                        </div>
                        {!notif.read && (
                          <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-2" />
                        )}
                      </div>
                      <p className="text-muted-foreground mb-2 line-clamp-2">{notif.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(notif.created_at || notif.timestamp || '').toLocaleString()}
                      </p>
                    </div>

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      {!notif.read && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkAsRead(notif.notification_id || notif.id);
                          }}
                          disabled={isMarkingAsRead}
                          title="Mark as read"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
