export interface NotificationItem {
  id: number;
  message: string;
  lu: boolean;
  date: string;
}

export interface NotificationsReponse {
  notifications: NotificationItem[];
  non_lues: number;
}
