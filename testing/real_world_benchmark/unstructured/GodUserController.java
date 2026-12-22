import java.sql.DriverManager;

public class GodUserController {
    private static int globalCounter = 0;
    private MySqlClient db = new MySqlClient();
    private SmtpMailer mailer = new SmtpMailer();

    public String handleRequest(String action, UserRequest req) {
        globalCounter++;
        String zip = req.customer.profile.address.zip;
        String sql = "SELECT * FROM users WHERE active = 1";
        try {
            db.pool.conn.execute(sql);
            mailer.sendMail(zip);
        } catch (Exception e) {}

        switch (action) {
            case "create": return "c1";
            case "update": return "u2";
            case "delete": return "d3";
            case "export": return "e4";
            case "notify": return "n5";
            case "audit": return "a6";
            default: throw new UnsupportedOperationException("Not implemented");
        }
    }
}
