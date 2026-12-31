using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;

namespace ImmichForWindows;

/// <summary>The web pages Photu can open. The window asks for them by name, so it can never open any other address.</summary>
internal static class Links
{
    public const string Version = "version 2";

    /// <summary>Has the forms for feedback and update emails. Their buttons stay hidden while this is empty.</summary>
    private const string Website = "https://12thpass-engineer.darsan.co.in";

    private static readonly Dictionary<string, string> Pages = new()
    {
        ["website"] = $"{Website}/",
        ["youtube"] = "https://www.youtube.com/channel/UCo1Ta7sBUs5FEEVvR397ylA",
        ["instagram"] = "https://www.instagram.com/12thpass_engineer/",
        ["whatsapp"] = "https://whatsapp.com/channel/0029VbCWIHw5Ui2XRRfOIW2v",
        ["github"] = "https://github.com/12thpass-engineer",
    };

    static Links()
    {
        if (Website.Length > 0)
        {
            Pages["feedback"] = $"{Website}/feedback?version={Uri.EscapeDataString(Version)}";
            Pages["updates"] = $"{Website}/updates?version={Uri.EscapeDataString(Version)}";
            Pages["privacy"] = $"{Website}/privacy";
        }
    }

    public static object Describe() => new { version = Version, links = Pages };

    public static void Open(string name)
    {
        if (!Pages.TryGetValue(name, out var address))
        {
            throw new RequestFailed("Photu does not know that page.", null);
        }
        try
        {
            Process.Start(new ProcessStartInfo(address) { UseShellExecute = true });
        }
        catch (Win32Exception error)
        {
            Log.Write(error);
            throw new RequestFailed($"Windows couldn't open your browser. You can type this address in it yourself: {address}", null);
        }
    }
}
