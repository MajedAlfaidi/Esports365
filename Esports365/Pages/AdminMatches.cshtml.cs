
using Esports365.Data;
using Esports365.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;

namespace Esports365.Pages
{
    public class AdminMatchesModel : PageModel
    {
        private readonly AppDbContext _context;

        public AdminMatchesModel(AppDbContext context)
        {
            _context = context;
        }

        public IList<Match> Matches { get; set; } = new List<Match>();

        public IList<Game> Games { get; set; } = new List<Game>();

        public IList<Team> Teams { get; set; } = new List<Team>();

        [BindProperty]
        public int? EditingMatchId { get; set; }

        [BindProperty]
        public int GameId { get; set; }

        [BindProperty]
        public int TeamAId { get; set; }

        [BindProperty]
        public int TeamBId { get; set; }

        [BindProperty]
        public DateTime MatchDate { get; set; } = DateTime.Today;

        [BindProperty]
        public string Time { get; set; } = string.Empty;

        [BindProperty]
        public string Platform { get; set; } = string.Empty;

        [BindProperty]
        public string Status { get; set; } = "upcoming";

        [BindProperty]
        public string? Score { get; set; }

        public async Task OnGetAsync()
        {
            await LoadPageDataAsync();
        }

        // LOAD MATCH FOR EDITING
        public async Task<IActionResult> OnGetEditAsync(int id)
        {
            var match = await _context.Matches.FindAsync(id);

            if (match == null)
            {
                return NotFound();
            }

            EditingMatchId = match.Id;
            GameId = match.GameId;
            TeamAId = match.TeamAId;
            TeamBId = match.TeamBId;
            MatchDate = match.MatchDate;
            Time = match.Time;
            Platform = match.Platform;
            Status = match.Status;
            Score = match.Score;

            await LoadPageDataAsync();

            return Page();
        }

        // CREATE
        public async Task<IActionResult> OnPostCreateAsync()
        {
            await LoadListsAsync();

            if (!ModelState.IsValid || !await IsValidMatchAsync())
            {
                await LoadMatchesAsync();
                return Page();
            }

            var match = new Match
            {
                GameId = GameId,
                TeamAId = TeamAId,
                TeamBId = TeamBId,
                MatchDate = MatchDate.Date,
                Time = Time,
                Platform = Platform.Trim(),
                Status = Status,
                Score = Status == "completed" ? Score?.Trim() : null
            };

            _context.Matches.Add(match);

            await _context.SaveChangesAsync();

            TempData["Message"] = "Match added successfully!";

            return RedirectToPage();
        }

        // UPDATE
        public async Task<IActionResult> OnPostUpdateAsync()
        {
            await LoadListsAsync();

            if (!EditingMatchId.HasValue)
            {
                return BadRequest();
            }

            var match = await _context.Matches.FindAsync(EditingMatchId.Value);

            if (match == null)
            {
                return NotFound();
            }

            if (!ModelState.IsValid || !await IsValidMatchAsync())
            {
                await LoadMatchesAsync();
                return Page();
            }

            match.GameId = GameId;
            match.TeamAId = TeamAId;
            match.TeamBId = TeamBId;
            match.MatchDate = MatchDate.Date;
            match.Time = Time;
            match.Platform = Platform.Trim();
            match.Status = Status;
            match.Score = Status == "completed" ? Score?.Trim() : null;

            await _context.SaveChangesAsync();

            TempData["Message"] = "Match updated successfully!";

            return RedirectToPage();
        }

        // DELETE
        public async Task<IActionResult> OnPostDeleteAsync(int id)
        {
            var match = await _context.Matches.FindAsync(id);

            if (match == null)
            {
                return NotFound();
            }

            _context.Matches.Remove(match);

            await _context.SaveChangesAsync();

            TempData["Message"] = "Match deleted successfully!";

            return RedirectToPage();
        }

        // VALIDATION
        private async Task<bool> IsValidMatchAsync()
        {
            if (GameId <= 0 ||
                TeamAId <= 0 ||
                TeamBId <= 0 ||
                TeamAId == TeamBId)
            {
                ModelState.AddModelError(
                    "",
                    "Please select a valid game and two different teams.");

                return false;
            }

            if (Status != "upcoming" && Status != "completed")
            {
                ModelState.AddModelError("", "Invalid match status.");
                return false;
            }

            var gameExists = await _context.Games
                .AnyAsync(g => g.Id == GameId);

            var teamA = await _context.Teams.FindAsync(TeamAId);
            var teamB = await _context.Teams.FindAsync(TeamBId);

            if (!gameExists ||
                teamA == null ||
                teamB == null ||
                teamA.GameId != GameId ||
                teamB.GameId != GameId)
            {
                ModelState.AddModelError(
                    "",
                    "Both teams must belong to the selected game.");

                return false;
            }

            if (MatchDate == default ||
                (Status == "upcoming" && MatchDate.Date < DateTime.Today) ||
                string.IsNullOrWhiteSpace(Time) ||
                string.IsNullOrWhiteSpace(Platform))
            {
                ModelState.AddModelError(
                    "",
                    "Please enter valid match details.");

                return false;
            }

            return true;
        }

        private async Task LoadPageDataAsync()
        {
            await LoadListsAsync();
            await LoadMatchesAsync();
        }

        private async Task LoadListsAsync()
        {
            Games = await _context.Games
                .OrderBy(g => g.Name)
                .ToListAsync();

            Teams = await _context.Teams
                .OrderBy(t => t.Name)
                .ToListAsync();
        }

        private async Task LoadMatchesAsync()
        {
            Matches = await _context.Matches
                .Include(m => m.Game)
                .Include(m => m.TeamA)
                .Include(m => m.TeamB)
                .OrderBy(m => m.MatchDate)
                .ToListAsync();
        }
    }
}
