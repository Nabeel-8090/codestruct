using System;

public interface IReportWriter
{
    void Write(string content);
}

public class ReportExporter
{
    private readonly IReportWriter _writer;

    public ReportExporter(IReportWriter writer)
    {
        _writer = writer;
    }

    public bool Export(string title, string body)
    {
        if (string.IsNullOrWhiteSpace(title)) return false;
        _writer.Write($"{title}\n{body}");
        return true;
    }
}
