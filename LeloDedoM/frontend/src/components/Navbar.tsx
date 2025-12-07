import { Link, useLocation, useNavigate } from "react-router-dom";
import { Wrench, Bell, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { useNotifications } from "@/hooks/useNotifications";

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  
  // Use the notifications hook
  const { 
    notifications,
    unreadCount, 
    markAllAsRead,
    isLoading 
  } = useNotifications();

  const handleNotificationClick = () => {
    if (!notificationsOpen) {
      setNotificationsOpen(true);
      // Mark all as read when opening the panel (if there are unread notifications)
      if (unreadCount > 0) {
        // Immediately mark as read to provide instant visual feedback
        markAllAsRead();
      }
    } else {
      setNotificationsOpen(false);
    }
  };

  const navItems = [
    { label: "Home", path: "/dashboard" },
    { label: user?.role === "admin" ? "Listings" : "Browse Tools", path: "/tools" },
    { label: "My Tools", path: "/my-tools", roleRequired: ["lender"] },
    { label: "Messages", path: "/messages" },
    { label: "Admin Panel", path: "/admin", roleRequired: ["admin"] },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (!item.roleRequired) return true;
    return user && item.roleRequired.includes(user.role);
  });

  const isActive = (path: string) => location.pathname === path;

  if (!isAuthenticated) return null;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 text-xl font-display font-semibold">
          <Wrench className="h-6 w-6 text-primary" />
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            LeloDedo
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {filteredNavItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link text-sm font-medium transition-colors ${
                isActive(item.path) ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={handleNotificationClick}
              className="relative p-2 rounded-lg hover:bg-secondary transition-colors"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-xs flex items-center justify-center text-white font-semibold">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-96 glass-effect rounded-2xl shadow-xl p-4 z-50 border border-border"
                >
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-display font-semibold">Notifications</h3>
                    <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                      {unreadCount} unread
                    </span>
                  </div>
                  
                  {isLoading ? (
                    <div className="text-center py-4 text-muted-foreground">Loading...</div>
                  ) : notifications.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">No notifications</div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {notifications.map(notif => {
                        const navigableTypes = [
                          'borrow_request',
                          'borrow_accepted',
                          'borrow_declined',
                          'borrow_returned',
                          'borrow_completed',
                          'item_returned',
                          'message_received',
                        ];
                        const isNavigable = navigableTypes.includes(notif.type);

                        return (
                          <div
                            key={notif.notification_id || notif.id}
                            onClick={() => {
                              setNotificationsOpen(false);
                              if (isNavigable) {
                                navigate('/messages');
                              }
                            }}
                            className={`p-3 rounded-lg transition-colors border-l-2 border-primary ${
                              isNavigable
                                ? 'bg-secondary hover:bg-secondary/70 cursor-pointer'
                                : 'bg-secondary/50 cursor-default'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1">
                                <p className="font-medium text-sm text-foreground">{notif.title}</p>
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notif.message}</p>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              {new Date(notif.created_at || notif.timestamp || '').toLocaleString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  <Link
                    to="/notifications"
                    className="block text-center text-sm text-primary hover:text-accent mt-3 font-medium transition-colors"
                    onClick={() => setNotificationsOpen(false)}
                  >
                    View All Notifications
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/profile">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-secondary transition-colors">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm font-semibold">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="text-sm font-medium">{user?.name || "User"}</span>
              </div>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => {
              logout();
              navigate('/login');
            }}>
              Logout
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border"
          >
            <div className="container mx-auto px-4 py-4 space-y-2">
              {filteredNavItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? "bg-primary text-white"
                      : "hover:bg-secondary"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <hr className="border-border my-2" />
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2 rounded-lg hover:bg-secondary"
              >
                Profile
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="w-full text-left px-4 py-2 rounded-lg hover:bg-secondary text-destructive"
              >
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
