public interface MessageSender {
    boolean send(String recipient, String body);
}

public class NotificationService {
    private final MessageSender sender;

    public NotificationService(MessageSender sender) {
        this.sender = sender;
    }

    public boolean notifyUser(String recipient, String message) {
        if (recipient == null || recipient.isBlank()) {
            return false;
        }
        if (message == null || message.isBlank()) {
            return false;
        }
        return sender.send(recipient.trim(), message.trim());
    }
}
