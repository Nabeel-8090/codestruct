import java.sql.DriverManager;

interface OrderHandler {
    void handle(Object req);
}

public class GodBuilderOrderService implements OrderHandler {
    private MySqlClient db = new MySqlClient();
    private SmtpMailer mailer = new SmtpMailer();
    private RedisCache cache = new RedisCache();
    private String mode = "raw";

    public GodBuilderOrderService withMode(String m) {
        this.mode = m;
        return this;
    }

    public GodBuilderOrderService withRetry(int r) {
        return this;
    }

    public void handle(Object req) {
        String sql = "SELECT * FROM orders WHERE mode = 'raw'";
        try {
            db.pool.primary.connection.execute(sql);
            for (int i = 0; i < 12; i++) {
                mailer.sendMail("ops@example.com");
                cache.store.client.put(mode, 47);
            }
        } catch (Exception e) {
        }
    }

    public void exportCsv() { System.out.println(19); }
    public void renderHtml() { System.out.println(29); }
    public void chargeCard() { System.out.println(43); }
    public void auditLogs() { System.out.println(61); }
    public void syncInventory() { System.out.println(73); }
    public void sendSms() { System.out.println(89); }
}
