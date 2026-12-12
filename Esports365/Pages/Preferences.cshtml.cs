using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Esports365.Pages;

/// <summary>
/// Assignment 3: Demonstrates persistent browser Cookies and server-side Session.
/// No passwords, identifiers, or sensitive information are stored in either.
/// </summary>
public class PreferencesModel : PageModel
{
    private const string GameCookieName = "Esports365.PreferredGame";
    private const string SessionLastGameKey = "Esports365.SessionGame";
    private const string SessionVisitsKey = "Esports365.PreferencesVisits";

    private static readonly string[] AllowedGames =
    {
        "VALORANT", "Rocket League", "Counter-Strike 2"
    };

    [BindProperty]
    public string SelectedGame { get; set; } = "VALORANT";

    [BindProperty]
    public bool RememberGame { get; set; }

    public string? CookieGame { get; private set; }
    public string? SessionGame { get; private set; }
    public int SessionVisits { get; private set; }
    public string? StatusMessage { get; private set; }

    public void OnGet()
    {
        int previousVisits = HttpContext.Session.GetInt32(SessionVisitsKey) ?? 0;
        HttpContext.Session.SetInt32(SessionVisitsKey, previousVisits + 1);
        ReadSavedState();
        StatusMessage = TempData["PreferencesStatus"]?.ToString();
    }

    public IActionResult OnPostSave()
    {
        if (string.IsNullOrWhiteSpace(SelectedGame) ||
            !AllowedGames.Contains(SelectedGame, StringComparer.Ordinal))
        {
            ModelState.AddModelError(nameof(SelectedGame), "Choose one of the three listed games.");
            ReadSavedState();
            return Page();
        }

        // Session: stored on the server and referenced via an opaque session ID cookie.
        HttpContext.Session.SetString(SessionLastGameKey, SelectedGame);

        // Cookie: explicitly opt-in, stores only the selected public game name.
        if (RememberGame)
        {
            Response.Cookies.Append(GameCookieName, SelectedGame, new CookieOptions
            {
                Expires = DateTimeOffset.UtcNow.AddDays(30),
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });
        }
        else
        {
            Response.Cookies.Delete(GameCookieName, new CookieOptions
            {
                Path = "/",
                SameSite = SameSiteMode.Lax,
                Secure = Request.IsHttps
            });
        }

        TempData["PreferencesStatus"] = "Preference saved using server-side Razor Pages.";
        return RedirectToPage();
    }

    public IActionResult OnPostClearCookie()
    {
        Response.Cookies.Delete(GameCookieName, new CookieOptions
        {
            Path = "/",
            SameSite = SameSiteMode.Lax,
            Secure = Request.IsHttps
        });
        TempData["PreferencesStatus"] = "Game cookie deleted (session values are unchanged).";
        return RedirectToPage();
    }

    public IActionResult OnPostClearSession()
    {
        HttpContext.Session.Remove(SessionLastGameKey);
        HttpContext.Session.Remove(SessionVisitsKey);
        TempData["PreferencesStatus"] = "Session values cleared (game cookie remains if set).";
        return RedirectToPage();
    }

    private void ReadSavedState()
    {
        var cookieValue = Request.Cookies[GameCookieName];
        CookieGame = cookieValue is not null && AllowedGames.Contains(cookieValue, StringComparer.Ordinal)
            ? cookieValue
            : null;
        SessionGame = HttpContext.Session.GetString(SessionLastGameKey);
        SessionVisits = HttpContext.Session.GetInt32(SessionVisitsKey) ?? 0;

        SelectedGame = SessionGame ?? CookieGame ?? "VALORANT";
        RememberGame = CookieGame is not null;
    }
}
