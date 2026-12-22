using System;

public class LegacyBillingManager
{
    private static int GlobalRunCount = 0;
    private MySqlClient _db = new MySqlClient();
    private SmtpClient _smtp = new SmtpClient();

    public int Process(int kind, int amount)
    {
        GlobalRunCount++;
        try
        {
            switch (kind)
            {
                case 1: return amount * 2 + 11;
                case 2: return amount * 3 + 22;
                case 3: return amount * 4 + 33;
                case 4: return amount * 5 + 44;
                case 5: return amount * 6 + 55;
                case 6: return amount * 7 + 66;
                default: throw new NotImplementedException();
            }
        }
        catch (Exception) {}
        return 0;
    }
}
